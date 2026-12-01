export default function Avatar({ name, size = 'normal', photo }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')

  return photo
    ? <img className={`avatar avatar-photo ${size}`} src={photo} alt="" />
    : <span className={`avatar ${size}`} aria-hidden="true">{initials}</span>
}
