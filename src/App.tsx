import { useSDK } from '@contentful/react-apps-toolkit';
import type { KnownAppSDK } from '@contentful/app-sdk';
import { EntryEditor } from './locations/EntryEditor';

export default function App() {
  const sdk = useSDK<KnownAppSDK>();

  if (sdk.location.is('entry-editor')) {
    return <EntryEditor />;
  }

  return (
    <div style={{ padding: 24, color: '#666', fontSize: 14 }}>
      This app only runs in the Entry Editor location.
    </div>
  );
}
