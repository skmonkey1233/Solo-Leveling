import { CheckCircle2, Circle, Flame, LockKeyhole, ShieldCheck, Trash2 } from 'lucide-react';
import PhotoProofButton from './PhotoProofButton.jsx';

export default function QuestCard({ quest, onComplete, onUndo, onRemove, onProofComplete, canRemove = false, canManualComplete = false, strictPhotoProof = true, extraActions = null }) {
  function removeQuest() {
    const confirmed = window.confirm(`Remove quest: ${quest.title}?`);
    if (!confirmed) return;
    onRemove(quest.id);
  }

  function toggleQuest() {
    if (!canManualComplete) return;

    if (quest.completed) {
      onUndo(quest.id);
      return;
    }

    if ((strictPhotoProof || quest.proofRequired) && quest.proof?.status !== 'verified') {
      window.alert('This quest requires photo proof. Upload a photo first; there is no tick bypass for normal users.');
      return;
    }

    onComplete(quest.id);
  }

  const proofRequired = strictPhotoProof || quest.proofRequired;

  return (
    <article className={quest.completed ? 'quest-card completed' : 'quest-card'}>
      {canManualComplete ? (
        <button className="quest-toggle" onClick={toggleQuest} aria-label={quest.completed ? 'Undo quest' : 'Complete quest'}>
          {quest.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
        </button>
      ) : (
        <div className={quest.completed ? 'quest-status verified' : 'quest-status locked'} title="Normal users must complete quests through photo proof only.">
          {quest.completed ? <CheckCircle2 size={24} /> : <LockKeyhole size={22} />}
        </div>
      )}

      <div className="quest-info">
        <div className="quest-title-row">
          <h3>{quest.title}</h3>
          {quest.main && <span className="main-tag"><Flame size={13} /> Main</span>}
          {proofRequired && <span className="proof-tag"><ShieldCheck size={13} /> Photo Proof Required</span>}
          {quest.proof?.status === 'verified' && <span className="proof-tag verified"><ShieldCheck size={13} /> Proof Saved</span>}
        </div>
        <p>{quest.difficulty} · {quest.stat}</p>
        {quest.proof?.status === 'verified' && (
          <div className="proof-preview">
            <img src={quest.proof.imageDataUrl} alt={`Proof for ${quest.title}`} />
            <span>{quest.proof.note}</span>
          </div>
        )}
      </div>

      <div className="quest-actions">
        <strong className="xp-pill">+{quest.xp} XP</strong>
        {onProofComplete && (
          <PhotoProofButton item={quest} onProof={onProofComplete} label={quest.completed ? 'Retake Proof' : 'Verify Photo'} />
        )}
        {extraActions}
        {canRemove && onRemove && (
          <button className="remove-quest-btn" onClick={removeQuest} aria-label={`Remove ${quest.title}`} title="Remove quest">
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </article>
  );
}
