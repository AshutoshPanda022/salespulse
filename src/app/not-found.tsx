import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link href="/" className="btn btn-primary mt-4">Back to the dashboard</Link>
    </div>
  );
}
