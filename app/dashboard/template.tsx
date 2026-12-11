// A diferencia del layout, el template se vuelve a montar en cada navegación:
// así cada página del panel repite su animación de entrada.
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="enter-stagger-deep contents">{children}</div>
}
