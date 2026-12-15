// esqueleto mostrado enquanto os dados carregam
export default function Skeleton() {
  return (
    <div className="page" role="status" aria-label="Carregando" style={{ gap: 16 }}>
      <div className="sk" style={{ height: 44, width: '60%' }} />
      <div className="sk" style={{ height: 168, borderRadius: 20 }} />
      <div className="sk" style={{ height: 76 }} />
      <div className="sk" style={{ height: 64 }} />
      <div className="sk" style={{ height: 64 }} />
    </div>
  )
}
