const P = {
  x: 'M6 6l12 12M18 6L6 18',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z',
  mercado: 'M4 5h2l2 10h10l2-7H7M10 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01',
  pix: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM13.2 6.5L8.6 13h3.4l-1.2 4.5L15.4 11H12z',
  saude: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  comida: 'M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10',
  salario: 'M3 7h18v10H3zM12 12a2 2 0 1 0 0-.01M7 7v10M17 7v10',
  carro: 'M5 16V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v8zM5 12h14M8 19v-3M16 19v-3',
  outros: 'M5 12h.01M12 12h.01M19 12h.01',
  cofre: 'M5 11a7 6 0 0 1 13-2h2v4h-2a7 6 0 0 1-3 3v3h-3v-2h-2v2H7v-3a6 6 0 0 1-2-5zM10 6h3',
  extrato: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  cartao: 'M3 6h18v12H3zM3 10h18M7 15h4',
  casa: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  voltar: 'M15 5l-7 7 7 7',
  prox: 'M9 5l7 7-7 7',
  mais: 'M12 5v14M5 12h14',
  lupa: 'M20 20l-4-4M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  olho: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  sino: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4',
  cadeado: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  sair: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  sol: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  lua: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  gastos: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  boleto: 'M3 5v14M6 5v14M9 5v10M12 5v14M15 5v10M18 5v14M21 5v14M9 19h0M15 19h0',
  celular: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  invest: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  digital: 'M12 11a3 3 0 0 1 3 3v3M9 14a3 3 0 0 1 6 0M6 14a6 6 0 0 1 12 0M4 12a8 8 0 0 1 16 0M12 17v2',
}
export default function Icon({ n, size = 20, sw = 1.9 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[n] || P.outros} />
    </svg>
  )
}
