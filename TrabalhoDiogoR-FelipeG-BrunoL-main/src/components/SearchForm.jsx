import { useEffect, useRef, useState } from 'react'
import { FUELS } from '../api/carsApi.js'
import { useDebouncedCallback } from '../hooks/useDebouncedCallback.js'
import { MAX_YEAR, MIN_YEAR, validateFilters } from '../utils/validation.js'

export default function SearchForm({ initialValues, onApply }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const formRef = useRef(null)
  const debouncedApply = useDebouncedCallback(onApply, 400)

  // Liga as mensagens de validação aos campos (setCustomValidity).
  useEffect(() => {
    for (const field of ['search', 'yearFrom', 'yearTo']) {
      formRef.current.elements[field].setCustomValidity(errors[field] ?? '')
    }
  }, [errors])

  const update = (event, { immediate = false } = {}) => {
    const next = { ...values, [event.target.name]: event.target.value }
    const nextErrors = validateFilters(next)
    setValues(next)
    setErrors(nextErrors)
    debouncedApply.cancel()
    if (Object.keys(nextErrors).length) return
    if (immediate) onApply(next)
    else debouncedApply(next)
  }

  // Enter ou botão "Pesquisar": sem esperar pelo debounce.
  const submit = (event) => {
    event.preventDefault()
    debouncedApply.cancel()
    if (event.currentTarget.reportValidity()) onApply({ ...values })
  }

  const select = (event) => update(event, { immediate: true })

  const describe = (field) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-erro` : undefined,
  })

  const errorText = (field) =>
    errors[field] && (
      <span className="field-error" id={`${field}-erro`}>
        {errors[field]}
      </span>
    )

  const yearInput = (name, label) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type="number"
        min={MIN_YEAR}
        max={MAX_YEAR}
        value={values[name]}
        onChange={update}
        {...describe(name)}
      />
      {errorText(name)}
    </div>
  )

  return (
    <form ref={formRef} className="filters" onSubmit={submit} noValidate role="search">
      <div className="field field-wide">
        <label htmlFor="search">Marca ou modelo</label>
        <input
          id="search"
          name="search"
          type="search"
          placeholder="ex.: Toyota Corolla"
          maxLength={60}
          value={values.search}
          onChange={update}
          {...describe('search')}
        />
        {errorText('search')}
      </div>

      <div className="field">
        <label htmlFor="fuel">Combustível</label>
        <select id="fuel" name="fuel" value={values.fuel} onChange={select}>
          <option value="">Todos</option>
          {FUELS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {yearInput('yearFrom', 'Ano desde')}
      {yearInput('yearTo', 'Ano até')}

      <div className="field">
        <label htmlFor="sort">Ordenar por</label>
        <select id="sort" name="sort" value={values.sort} onChange={select}>
          <option value="year">Ano</option>
          <option value="make">Marca</option>
          <option value="consumption">Consumo</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="order">Direção</label>
        <select id="order" name="order" value={values.order} onChange={select}>
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </div>

      <button type="submit">Pesquisar</button>
    </form>
  )
}
