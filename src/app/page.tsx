import Link from "next/link";
export default function HomePage() {
  return (
    <div className='flex flex-col items-center gap-6 py-12 text-center'>
      <div aria-hidden='true' className='text-6xl text-primary'></div>
      <h1 className='text-4xl font-bold tracking-tight'>Play Yatzy online</h1>
      <p className='text-lg text-muted'>
        Go for high scores and challenge your friends.
      </p>
      <Link
        href='/signup'
        className='rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:opacity-90'
      >
        Create account
      </Link>
    </div>
  );
}
