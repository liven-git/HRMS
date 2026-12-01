import Icon from './Icon'

export default function PageHeading({ title, subtitle, showAction = true, onAdd }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">OVERVIEW</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {showAction && (
        <button className="primary-button" onClick={onAdd}>
          <Icon name="plus" />Add employee
        </button>
      )}
    </div>
  )
}
