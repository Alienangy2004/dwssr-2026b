import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import express from 'express';
import { addRoutes, validateRouteConfig } from '../routes/index.js';

describe('validateRouteConfig - Validación Defensiva', () => {
  const validRouter = express.Router();
  const validMiddleware = (_req, _res, next) => next();

  // 1. Pruebas para basePath
  describe('1. Propiedad basePath', () => {
    test('debe rechazar basePath cuando no es un string (null, undefined, número, objeto, array)', () => {
      const invalidBasePaths = [null, undefined, 123, {}, []];

      for (const invalidPath of invalidBasePaths) {
        assert.throws(
          () => validateRouteConfig({ basePath: invalidPath, router: validRouter }, 0),
          TypeError,
        );
      }
    });

    test('debe rechazar basePath cuando es un string vacío ("")', () => {
      assert.throws(
        () => validateRouteConfig({ basePath: '', router: validRouter }, 0),
        TypeError,
      );
    });

    test('debe aceptar basePath válidos ("/", "/users", "/api/v1")', () => {
      const validBasePaths = ['/', '/users', '/api/v1'];

      for (const validPath of validBasePaths) {
        assert.doesNotThrow(() =>
          validateRouteConfig({ basePath: validPath, router: validRouter }, 0),
        );
      }
    });
  });

  // 2. Pruebas para router
  describe('2. Propiedad router', () => {
    test('debe rechazar router cuando no es una función (null, undefined, string, número, objeto, array)', () => {
      const invalidRouters = [null, undefined, 'notARouter', 123, {}, []];

      for (const invalidRouter of invalidRouters) {
        assert.throws(
          () => validateRouteConfig({ basePath: '/', router: invalidRouter }, 0),
          TypeError,
        );
      }
    });

    test('debe aceptar cualquier función válida (Router de Express o middleware)', () => {
      assert.doesNotThrow(() =>
        validateRouteConfig({ basePath: '/', router: validRouter }, 0),
      );
      assert.doesNotThrow(() =>
        validateRouteConfig({ basePath: '/custom', router: validMiddleware }, 0),
      );
    });
  });

  // 3. Pruebas para enabled
  describe('3. Propiedad enabled', () => {
    test('debe rechazar enabled cuando no es booleano ("true", 0, 1, objeto, null)', () => {
      const invalidEnabledValues = ['true', 0, 1, {}, null];

      for (const invalidEnabled of invalidEnabledValues) {
        assert.throws(
          () =>
            validateRouteConfig(
              { basePath: '/', router: validRouter, enabled: invalidEnabled },
              0,
            ),
          TypeError,
        );
      }
    });

    test('debe aceptar configuraciones sin la propiedad enabled (undefined por defecto)', () => {
      assert.doesNotThrow(() =>
        validateRouteConfig({ basePath: '/', router: validRouter }, 0),
      );
    });

    test('debe aceptar enabled válido (true o false)', () => {
      assert.doesNotThrow(() =>
        validateRouteConfig(
          { basePath: '/', router: validRouter, enabled: true },
          0,
        ),
      );
      assert.doesNotThrow(() =>
        validateRouteConfig(
          { basePath: '/', router: validRouter, enabled: false },
          0,
        ),
      );
    });
  });

  // 4. Pruebas de Integración
  describe('4. Integración con addRoutes y mensajes descriptivos', () => {
    test('los mensajes de error deben indicar el índice y la propiedad que falló', () => {
      assert.throws(
        () => validateRouteConfig({ basePath: '', router: validRouter }, 5),
        {
          name: 'TypeError',
          message: /domainRoutes\[5\]\.basePath/,
        },
      );

      assert.throws(
        () => validateRouteConfig({ basePath: '/', router: {} }, 3),
        {
          name: 'TypeError',
          message: /domainRoutes\[3\]\.router/,
        },
      );

      assert.throws(
        () =>
          validateRouteConfig(
            { basePath: '/', router: validRouter, enabled: 'yes' },
            7,
          ),
        {
          name: 'TypeError',
          message: /domainRoutes\[7\]\.enabled/,
        },
      );
    });

    test('validación en bucle: debe validar cada configuración y reportar el índice exacto del error', () => {
      const mounted = [];
      const mockApp = {
        use: (basePath, router) => mounted.push({ basePath, router }),
      };

      const mixedRoutes = [
        { basePath: '/', router: validRouter },
        { basePath: '/users', router: validRouter, enabled: true },
        { basePath: '/broken', router: 'invalidRouter' },
      ];

      assert.throws(() => addRoutes(mockApp, mixedRoutes), {
        name: 'TypeError',
        message: /domainRoutes\[2\]\.router/,
      });
    });

    test('configuración válida completa: debe montar solo las rutas habilitadas sin errores', () => {
      const mounted = [];
      const mockApp = {
        use: (basePath, router) => mounted.push({ basePath, router }),
      };

      const validRoutes = [
        { basePath: '/', router: validRouter },
        { basePath: '/users', router: validMiddleware, enabled: true },
        { basePath: '/debug', router: validRouter, enabled: false },
      ];

      assert.doesNotThrow(() => addRoutes(mockApp, validRoutes));
      assert.equal(mounted.length, 2);
      assert.equal(mounted[0].basePath, '/');
      assert.equal(mounted[1].basePath, '/users');
    });
  });
});
