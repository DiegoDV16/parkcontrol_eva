import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { AppLayout } from './layouts/AppLayout'
import { DashboardPage } from './pages/DashboardPage'
import { FilasPage } from './pages/FilasPage'
import { ForbiddenPage } from './pages/ForbiddenPage'
import { HistorialPage } from './pages/HistorialPage'
import { IncidenciasPage } from './pages/IncidenciasPage'
import { InspeccionPage } from './pages/InspeccionPage'
import { JefaturaPage } from './pages/JefaturaPage'
import { LoginPage } from './pages/LoginPage'
import { MensualesPage } from './pages/MensualesPage'
import { MovimientosPage } from './pages/MovimientosPage'
import { PerfilPage } from './pages/PerfilPage'
import { PreciosSitiosPage } from './pages/PreciosSitiosPage'
import { RecepcionPage } from './pages/RecepcionPage'
import { UsuariosPage } from './pages/UsuariosPage'
import { VehiculosActivosPage } from './pages/VehiculosActivosPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="perfil" element={<PerfilPage />} />
          <Route path="filas" element={<FilasPage />} />
          <Route path="historial" element={<HistorialPage />} />

          <Route element={<ProtectedRoute roles={[1, 2]} />}>
            <Route path="recepcion" element={<RecepcionPage />} />
            <Route path="vehiculos" element={<VehiculosActivosPage />} />
            <Route path="mensuales" element={<MensualesPage />} />
            <Route path="movimientos" element={<MovimientosPage />} />
            <Route path="inspeccion" element={<InspeccionPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[2]} />}>
            <Route path="incidencias" element={<IncidenciasPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[1]} />}>
            <Route path="precios-sitios" element={<PreciosSitiosPage />} />
            <Route path="usuarios" element={<UsuariosPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[1, 3]} />}>
            <Route path="jefatura" element={<JefaturaPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
