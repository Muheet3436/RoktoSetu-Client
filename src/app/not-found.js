import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <p className="text-7xl font-extrabold text-[#8D263D]">404</p>
      <h1 className="mt-4 text-3xl font-extrabold text-[#172B45]">This page could not be found</h1>
      <p className="mt-3 text-[#354052]">The page you are looking for may have moved, or the donation request is no longer available.</p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-[#8D263D] px-7 py-3 text-sm font-bold text-white hover:bg-[#172B45]">Back to Home</Link>
    </div>
  );
}
