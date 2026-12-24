import { Suspense } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { Agentation } from 'agentation';

const isAgentationEnabled = import.meta.env.DEV;

function App() {
  return (
    <>
      <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading...</div>}>
        <RouterProvider router={router} />
      </Suspense>
      {isAgentationEnabled && <Agentation />}
    </>
  );
}

export default App;
