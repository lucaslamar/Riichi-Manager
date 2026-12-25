/** Lista sem nada: o que falta e, quando há, o próximo passo num botão. */
export default function EstadoVazio({
  texto,
  rotuloAcao,
  aoAgir,
}: {
  texto: string
  rotuloAcao?: string
  aoAgir?: () => void
}) {
  return (
    <div className="ptd-estado-vazio">
      <p className="ptd-vazio">{texto}</p>
      {rotuloAcao && aoAgir && (
        <button type="button" className="btn-contorno" onClick={aoAgir}>
          {rotuloAcao}
        </button>
      )}
    </div>
  )
}
