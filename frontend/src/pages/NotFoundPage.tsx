import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StickerDoodle, TicketDoodle } from '../components/Doodles';

export const NotFoundPage = () => (
  <div className="container-page flex min-h-[62vh] flex-col items-center justify-center pb-16 pt-32 text-center">
    <div className="relative">
      <TicketDoodle className="w-48 rotate-[-8deg]" fill="#fdfbf5" accent="#ef5b45" />
      <StickerDoodle
        className="absolute -right-10 -top-8 w-20 rotate-12"
        label="404"
        sublabel="OOPS"
        tone="#f5c63c"
      />
    </div>
    <p className="mt-8 text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand">
      404 · Wrong turn
    </p>
    <h1 className="heading-lg mt-3">This seat doesn&apos;t exist.</h1>
    <p className="mt-4 max-w-md text-sm font-semibold leading-6 text-ink/55">
      The page you were looking for has moved on. Head back to the catalogue and
      find something worth showing up for.
    </p>
    <Link to="/" className="btn-primary mt-7">
      <ArrowLeft className="h-4 w-4" /> Back to events
    </Link>
  </div>
);
