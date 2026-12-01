import { configResult } from './lib/config';
import { Dashboard } from './pages/Dashboard';

export function App() {
  if (!configResult.ok) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F2FC] px-4 text-[#24243A]">
        <section className="w-full max-w-md rounded-[20px] border border-[#EAE9F2] bg-white p-6 shadow-[0_10px_30px_-8px_rgba(25,26,48,0.08)]">
          <h1 className="text-base font-semibold text-[#24243A]">
            Environment configuration required
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#85859A]">
            Set the following variables in{' '}
            <code className="rounded bg-[#F3F2FC] px-1.5 py-0.5 text-[#24243A]">
              dashboard/.env
            </code>{' '}
            and restart the development server:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-[#E5A05A]">
            {configResult.missing.map((key) => (
              <li key={key}>
                <code>{key}</code>
              </li>
            ))}
          </ul>
        </section>
      </main>
    );
  }

  return <Dashboard deviceId={configResult.config.deviceId} />;
}

export default App;
