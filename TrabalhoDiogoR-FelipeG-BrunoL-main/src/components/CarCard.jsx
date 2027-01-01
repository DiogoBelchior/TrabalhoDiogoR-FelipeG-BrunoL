import { FUELS } from '../api/carsApi.js'
import { formatDate, formatNumber, text } from '../utils/format.js'

const fuelLabel = (fuel) => FUELS.find(([value]) => value === fuel)?.[1] ?? text(fuel)

function StartStop({ value }) {
  if (value === null) return <span className="badge">Start-stop: —</span>
  return (
    <span className={value ? 'badge badge-yes' : 'badge badge-no'}>
      Start-stop: {value ? '✔ Sim' : '✖ Não'}
    </span>
  )
}

export default function CarCard({ car, isFavorite, onToggleFavorite }) {
  const name = `${text(car.make)} ${text(car.model)}`
  const details = [
    ['Ano', car.year ?? '—'],
    ['Combustível', fuelLabel(car.fuel)],
    ['Consumo', car.consumption === null ? '—' : `${formatNumber(car.consumption, 1)} L/100 km`],
    ['Cilindros', formatNumber(car.cylinders)],
    ['Tração', text(car.drive)],
    ['Categoria', text(car.category)],
    ['Registado em', formatDate(car.createdOn)],
  ]

  return (
    <li className="card">
      <div className="card-head">
        <h2>{name}</h2>
        <button
          type="button"
          className="favorite"
          aria-pressed={isFavorite}
          aria-label={`${isFavorite ? 'Remover dos' : 'Adicionar aos'} favoritos: ${name}`}
          onClick={() => onToggleFavorite(car)}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>
      <dl>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <StartStop value={car.startStop} />
    </li>
  )
}
