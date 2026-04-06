import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import ExerciseListCard from "../components/ExerciseListCard";
import Sidebar from "../components/Sidebar";
import SaveListModal from "../components/SaveListModal";
import type { Exercise } from "../types/exercise";
import styles from "./ExerciseListPage.module.css";
import "./ExerciseListPage.css";

interface CartExerciseWithImage extends Exercise {
  image_url?: string;
}

export default function ExerciseListPage() {
  const [cartExercises, setCartExercises] = useState<CartExerciseWithImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCartExercises();
    window.addEventListener('cartUpdated', fetchCartExercises);
    return () => window.removeEventListener('cartUpdated', fetchCartExercises);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCartExercises = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setCartExercises([]); setLoading(false); return; }

      const { data, error } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .order('added_at', { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) { setCartExercises([]); setLoading(false); return; }

      const exerciseIds = data.map((item) => item.exercise_id);
      const { data: exerciseData } = await supabase
        .from('exercises')
        .select('id, image_path')
        .in('id', exerciseIds)
        .or(`visibility.is.null,visibility.eq.${user.id}`);

      const exercisesWithUrls: CartExerciseWithImage[] = data.map((item) => {
        const dbExercise = exerciseData?.find((ex) => ex.id === item.exercise_id);

        let imageUrl = "/images/default.png";
        if (dbExercise?.image_path) {
          const { data: urlData } = supabase.storage
            .from("exercise-images")
            .getPublicUrl(dbExercise.image_path);
          if (urlData?.publicUrl) imageUrl = urlData.publicUrl;
        }

        return {
          id: item.exercise_id,
          name: item.name,
          category: item.category || '',
          description: item.description || '',
          image_path: item.image_path,
          image_url: imageUrl,
          frequency: item.frequency,
          frequencyType: item.frequency_type as 'week' | 'day' | 'month',
          sets: item.sets,
          reps: item.reps,
          repType: item.rep_type as 'reps' | 'seconds',
          comments: item.comments,
          addedAt: item.added_at,
        };
      });

      setCartExercises(exercisesWithUrls);
    } catch (error) {
      console.error("Error fetching cart exercises:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (id: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('cart_items').delete().eq('user_id', user.id).eq('exercise_id', id);
    window.dispatchEvent(new Event('cartUpdated'));
    fetchCartExercises();
  };

  const handleClearCart = async () => {
    if (!window.confirm("Are you sure you want to clear all exercises from the cart?")) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('cart_items').delete().eq('user_id', user.id);
    window.dispatchEvent(new Event('cartUpdated'));
    setCartExercises([]);
  };

  const handleSaveListSuccess = () => {
    alert('List saved successfully!');
  };



  const handleContinueBrowsing = () => {
    navigate("/home");
    window.scrollTo(0, 0);
  };

  const filteredExercises = cartExercises.filter(
    (ex) =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <div className={styles.loadingScreen}>Loading...</div>;
  }

  return (
    <div className={styles.phytheraApp}>
      <div className={styles.mainRow}>
        <div className={styles.exerciseListCol}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "24px",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <h1 className={styles.pageTitle}>Exercise List</h1>

            <div style={{ display: "flex", gap: "12px" }}>
              {cartExercises.length > 0 && (
                <button
                  onClick={() => navigate("/print")}
                  title="Print"
                  style={{
                    padding: "8px 10px",
                    background: "#dbeafe",
                    color: "#1d4ed8",
                    border: "1px solid #93c5fd",
                    borderRadius: "8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.2s",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "#bfdbfe")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "#dbeafe")}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                </button>
              )}
              {cartExercises.length > 0 && (
                <button
                  onClick={() => setShowSaveModal(true)}
                  title="Save List"
                  style={{
                    padding: "8px 10px",
                    background: "#ecfdf5",
                    color: "#059669",
                    border: "1px solid #a7f3d0",
                    borderRadius: "8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.2s",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "#d1fae5")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "#ecfdf5")}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                </button>
              )}
              {cartExercises.length > 0 && (
                <button
                  onClick={handleClearCart}
                  title="Clear List"
                  style={{
                    padding: "8px 10px",
                    background: "#fff1f2",
                    color: "#b91c1c",
                    border: "1px solid #fecaca",
                    borderRadius: "8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.2s",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "#fee2e2")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "#fff1f2")}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {filteredExercises.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "80px 20px",
                background: "#f9fafb",
                borderRadius: "12px",
                border: "2px dashed #d1d5db",
              }}
            >
              <div style={{ fontSize: "48px", marginBottom: "16px", opacity: 0.3 }}></div>
              <p style={{ fontSize: "1.3em", color: "#333", marginBottom: "12px", fontWeight: "600" }}>
                Your list is empty
              </p>
              <p style={{ fontSize: "1em", color: "#666", marginBottom: "30px" }}>
                Browse exercises and add them to create a prescription for your patient.
              </p>
              <button
                className={styles.browseButton}
                onClick={handleContinueBrowsing}
                style={{ padding: "14px 60px", fontSize: "16px" }}
              >
                Browse Exercises
              </button>
            </div>
          ) : (
            <>
              {filteredExercises.map((ex) => (
                <div key={ex.addedAt ?? ex.id} style={{ position: "relative", marginBottom: "16px" }}>
                  <ExerciseListCard
                    id={ex.id}
                    name={ex.name}
                    category={ex.category}
                    description={ex.description}
                    imageUrl={ex.image_url || "/images/default.png"}
                    frequency={ex.frequency}
                    frequencyType={ex.frequencyType}
                    sets={ex.sets}
                    reps={ex.reps}
                    repType={ex.repType}
                    comments={ex.comments}
                  />
                  <button
                    onClick={() => handleRemoveFromCart(ex.id)}
                    title="Remove from list"
                    className="exercise-list-remove-btn"
                  >
                    ×
                  </button>
                </div>
              ))}

              <div className={styles.browseBtnRow}>
                <button className={styles.browseButton} onClick={handleContinueBrowsing}>
                  Continue Browsing
                </button>
              </div>
            </>
          )}
        </div>

        <Sidebar exercises={filteredExercises} />
      </div>

      <SaveListModal
        isOpen={showSaveModal}
        exercises={cartExercises}
        onClose={() => setShowSaveModal(false)}
        onSaveSuccess={handleSaveListSuccess}
      />
    </div>
  );
}