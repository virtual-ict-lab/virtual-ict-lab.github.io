export default function AuthorProfile({ name, avatar, bio, links = [] }) {
  return (
    <section className="card author-profile" aria-label={`${name}のプロフィール`}>
      <div className="card__header avatar">
        {avatar && <img className="avatar__photo avatar__photo--sm" src={avatar} alt="" loading="lazy" />}
        <div className="avatar__intro">
          <div className="avatar__name">{name}</div>
          {bio && <small className="avatar__subtitle">{bio}</small>}
        </div>
      </div>
      {links.length > 0 && (
        <div className="card__footer">
          {links.map(({ label, url }) => (
            <a key={url} className="button button--secondary button--sm margin-right--sm" href={url} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
