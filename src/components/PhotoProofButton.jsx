import { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2 } from 'lucide-react';
import { buildPhotoProof } from '../lib/photoProof.js';

export default function PhotoProofButton({ item, onProof, label = 'Upload Proof', disabled = false }) {
  const inputRef = useRef(null);
  const [checking, setChecking] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      setChecking(true);
      const proof = await buildPhotoProof(file, item.title);
      onProof(item.id, proof);
    } catch (error) {
      window.alert(error.message || 'Photo proof failed. Please try again.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
      />
      <button
        type="button"
        className="ghost-btn proof-btn"
        disabled={disabled || checking}
        onClick={() => inputRef.current?.click()}
        title="Take or upload a photo as proof. It will be saved for review and this quest will be marked completed."
      >
        {checking ? <Loader2 size={16} className="spin" /> : item.proof?.status === 'verified' ? <CheckCircle2 size={16} /> : <Camera size={16} />}
        {checking ? 'Saving...' : item.proof?.status === 'verified' ? 'Proof Saved' : label}
      </button>
    </>
  );
}
