import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions";
import { getUser } from "@/lib/auth";

export function Navbar() {
  return (
    <header className='border-b'>
      <nav className='mx-auto flex max-w-4xl items-center gap-4 px-4 py-3'>
        <Link href='/' className='mr-auto text-lg font-bold'>
          YatzyHub
        </Link>
        <Link href='/play' className='hover:underline'>
          Play
        </Link>
        <Suspense>
          <NavLinks />
        </Suspense>
      </nav>
    </header>
  );
}

async function NavLinks() {
  const user = await getUser();

  if (user) {
    return (
      <>
        <Link href='/lobby' className='hover:underline'>
          Lobby
        </Link>
        <form action={logout}>
          <button className='cursor-pointer hover:underline'>Log out</button>
        </form>
      </>
    );
  }

  return (
    <>
      <Link href='/login' className='hover:underline'>
        Log in
      </Link>
      <Link href='/signup' className='hover:underline'>
        Sign up
      </Link>
    </>
  );
}
