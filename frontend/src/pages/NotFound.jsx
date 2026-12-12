import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <p className="nf-eyebrow">404</p>
        <h1 className="mt-3 text-4xl">This frame is empty.</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">The page you're looking for doesn't exist or has moved.</p>
        <Button to="/" className="mt-6">Back to home</Button>
      </div>
    </div>
  );
}
