import { getHomeViewModel } from './home.service.js';

export function renderHome(req, res) {
  // Cargando el viewmodel
  const viewModel = getHomeViewModel();
  // Entregando la vista
  res.render('index', viewModel);
}
