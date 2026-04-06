import { useState } from 'react';
import './ExerciseListCard.css'

interface ExerciseListCardProps {
  id: string;
  name: string;
  description: string;
  category: string;
  imageUrl?: string;
  frequency?: string;
  frequencyType?: 'week' | 'day' | 'month';
  sets?: string;
  reps?: string;
  repType?: 'reps' | 'seconds';
  comments?: string;
}

export default function ExerciseListCard({
  name,
  description,
  category,
  imageUrl,
  frequency,
  frequencyType,
  sets,
  reps,
  repType,
  comments,
}: ExerciseListCardProps) {
  const [imgError, setImgError] = useState(false);

  const handleImageError = () => {
    setImgError(true);
  };

  return (
    <div className="exercise-list-card">
      <div className="exercise-list-info">
        <div className="exercise-list-name-row">
          <h3 className="exercise-list-name">{name}</h3>
        </div>

        {category && (
          <span className="exercise-list-category-badge">{category}</span>
        )}

        <p className="exercise-list-description">
          {description}
        </p>
        
        {(frequency || sets || reps || comments) && (
          <div className="exercise-list-prescription">
            {frequency && frequencyType && (
              <p className="exercise-list-prescription-item">
                <span>Frequency:</span> {frequency}x/{frequencyType}
              </p>
            )}
            {sets && (
              <p className="exercise-list-prescription-item">
                <span>Sets:</span> {sets}
              </p>
            )}
            {reps && (
              <p className="exercise-list-prescription-item">
                <span>{repType === 'reps' ? 'Reps' : 'Duration'}:</span> {reps}{repType === 'seconds' ? 's' : ''}
              </p>
            )}
            {comments && (
              <p className="exercise-list-prescription-item">
                <span>Notes:</span> {comments}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="exercise-list-image">
        {!imgError && imageUrl ? (
          <img 
            src={imageUrl} 
            alt={name}
            onError={handleImageError}
          />
        ) : (
          <div className="exercise-list-no-image">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>No image</span>
          </div>
        )}
      </div>
    </div>
  );
}