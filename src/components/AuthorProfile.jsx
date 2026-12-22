export default function AuthorProfile({ name, avatar, bio, links = [] }) {
  return (
    <section className="not-prose my-6 rounded-lg border border-neutral-200 p-4 shadow-sm dark:border-neutral-700" aria-label={`${name}のプロフィール`}>
      <div className="flex items-center gap-3">
        {avatar && <img className="size-12 rounded-full" src={avatar} alt="" loading="lazy" />}
        <div className="flex flex-col">
          <div className="font-bold">{name}</div>
          {bio && <small className="text-sm">{bio}</small>}
        </div>
      </div>
      {links.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {links.map(({ label, url }) => (
            <a key={url} className="rounded bg-neutral-200 px-3 py-1 text-sm font-bold dark:bg-neutral-700" href={url} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
