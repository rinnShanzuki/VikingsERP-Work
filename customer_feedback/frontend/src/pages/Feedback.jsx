import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { submitFeedback, logoutUser } from "../api";

function Feedback() {

    const navigate = useNavigate();

    // ==========================================
    // FORM STATES
    // ==========================================

    const [rating, setRating] = useState(0);

    const [service, setService] = useState("");

    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");


    // ==========================================
    // SUBMIT FEEDBACK
    // ==========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        // Clear previous messages
        setError("");
        setSuccess("");


        // Make sure rating is selected
        if (rating === 0) {

            setError(
                "Please select a rating before submitting."
            );

            return;

        }


        try {

            setLoading(true);


            // ==========================================
            // SEND FEEDBACK TO BACKEND
            // ==========================================

            const data = await submitFeedback({
                service,
                rating,
                comment
            });


            console.log(
                "Feedback submitted successfully:",
                data
            );


            // ==========================================
            // SUCCESS
            // ==========================================

            setSuccess(
                "Thank you! Your feedback has been submitted successfully."
            );


            // Clear form
            setService("");

            setRating(0);

            setComment("");


        } catch (error) {

            console.error(
                "Feedback submission error:",
                error
            );


            setError(
                error.message ||
                "Failed to submit feedback. Please try again."
            );


        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // LOGOUT
    // ==========================================

    const handleLogout = () => {
        logoutUser();
    };


    // ==========================================
    // RATING TEXT
    // ==========================================

    const getRatingText = () => {

        if (rating === 0) {
            return "Select a rating";
        }

        if (rating === 1) {
            return "Very Poor";
        }

        if (rating === 2) {
            return "Poor";
        }

        if (rating === 3) {
            return "Average";
        }

        if (rating === 4) {
            return "Good";
        }

        if (rating === 5) {
            return "Excellent";
        }

        return "";

    };


    // ==========================================
    // PAGE
    // ==========================================

    return (

        <div className="feedback-page">


            {/* ======================================
                TOP NAVIGATION
            ====================================== */}

            <header className="feedback-header">

                <div className="header-brand">

                    <h1>
                        VIKING GRILL
                    </h1>

                    <span>
                        BAR • BILLARDS • KTV
                    </span>

                </div>


                <nav style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>

                    <a
                        href="http://localhost:5173/customer"
                        style={{
                            padding: '8px 14px',
                            background: '#7f1d1d',
                            color: '#fef2f2',
                            border: '1px solid #991b1b',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            textDecoration: 'none'
                        }}
                    >
                        ← Customer Portal
                    </a>

                    <a
                        href="http://localhost:5176/menu"
                        style={{
                            padding: '8px 14px',
                            background: '#1f2937',
                            color: '#f3f4f6',
                            border: '1px solid #374151',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            textDecoration: 'none'
                        }}
                    >
                        ← Digital Menu
                    </a>

                    <button
                        type="button"
                        onClick={() =>
                            navigate("/dashboard")
                        }
                    >
                        Dashboard
                    </button>


                    <button
                        type="button"
                        onClick={() =>
                            navigate("/feedback-history")
                        }
                    >
                        My Feedback
                    </button>


                    <button
                        type="button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </nav>

            </header>



            {/* ======================================
                MAIN CONTENT
            ====================================== */}

            <main className="feedback-container">


                {/* ==================================
                    PAGE INTRO
                ================================== */}

                <section className="feedback-intro">

                    <p className="section-label">
                        CUSTOMER FEEDBACK
                    </p>

                    <h2>
                        Tell Us About Your Experience
                    </h2>

                    <p>
                        Your feedback helps Viking Grill
                        improve our services and provide a
                        better experience for our customers.
                    </p>

                </section>



                {/* ==================================
                    FEEDBACK CARD
                ================================== */}

                <section className="feedback-card">


                    {/* ==================================
                        SUCCESS MESSAGE
                    ================================== */}

                    {success && (

                        <div className="feedback-success">

                            {success}

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/feedback-history"
                                    )
                                }
                            >
                                View My Feedback
                            </button>

                        </div>

                    )}



                    {/* ==================================
                        ERROR MESSAGE
                    ================================== */}

                    {error && (

                        <div className="feedback-error">

                            {error}

                        </div>

                    )}



                    {/* ==================================
                        FORM
                    ================================== */}

                    <form onSubmit={handleSubmit}>


                        {/* ==================================
                            SERVICE
                        ================================== */}

                        <div className="feedback-group">

                            <label htmlFor="service">
                                Service
                            </label>

                            <select
                                id="service"
                                value={service}
                                onChange={(e) =>
                                    setService(
                                        e.target.value
                                    )
                                }
                                required
                            >

                                <option value="">
                                    Select a service
                                </option>

                                <option value="Food and Beverage">
                                    Food & Beverage
                                </option>

                                <option value="Customer Service">
                                    Customer Service
                                </option>

                                <option value="Reservation">
                                    Reservation
                                </option>

                                <option value="Bar">
                                    Bar & Lounge
                                </option>

                                <option value="Billiards">
                                    Billiards Hall
                                </option>

                                <option value="KTV">
                                    KTV VIP Room
                                </option>

                            </select>

                            {/* Quick Service Selection Chips */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                                {[
                                    { label: '🍽️ Food & Drink', value: 'Food and Beverage' },
                                    { label: '🎤 KTV Room', value: 'KTV' },
                                    { label: '🎱 Billiards', value: 'Billiards' },
                                    { label: '🍷 Bar Lounge', value: 'Bar' },
                                    { label: '📋 Reservation', value: 'Reservation' },
                                    { label: '🤝 Staff Service', value: 'Customer Service' },
                                ].map(s => (
                                    <button
                                        key={s.value}
                                        type="button"
                                        onClick={() => setService(s.value)}
                                        style={{
                                            padding: '4px 10px',
                                            fontSize: '0.78rem',
                                            borderRadius: '6px',
                                            border: service === s.value ? '1px solid #ef4444' : '1px solid #374151',
                                            background: service === s.value ? 'rgba(239, 68, 68, 0.25)' : '#1f2937',
                                            color: service === s.value ? '#f87171' : '#9ca3af',
                                            cursor: 'pointer',
                                            fontWeight: service === s.value ? '600' : '400'
                                        }}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>

                        </div>



                        {/* ==================================
                            RATING
                        ================================== */}

                        <div className="feedback-group">

                            <label>
                                How would you rate your
                                experience?
                            </label>


                            <div className="rating-container">

                                {[1, 2, 3, 4, 5].map(
                                    (star) => (

                                        <button
                                            key={star}
                                            type="button"
                                            className={
                                                star <= rating
                                                    ? "star active"
                                                    : "star"
                                            }
                                            onClick={() =>
                                                setRating(star)
                                            }
                                            aria-label={
                                                `${star} star rating`
                                            }
                                        >
                                            ★
                                        </button>

                                    )
                                )}

                            </div>


                            <p className="rating-text">
                                {getRatingText()}
                            </p>

                        </div>



                        {/* ==================================
                            COMMENT
                        ================================== */}

                        <div className="feedback-group">

                            <label htmlFor="comment">
                                Your Feedback
                            </label>

                            {/* Quick Comment Chips */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                                {[
                                    '⭐ Delicious food & generous portions!',
                                    '⚡ Fast & attentive service!',
                                    '🎤 Amazing KTV sound system & room!',
                                    '🎱 Clean & professional billiards table!',
                                    '🍺 Ice cold drinks and great pulutan!',
                                    '🧼 Very clean venue and nice vibe!'
                                ].map(chip => (
                                    <button
                                        key={chip}
                                        type="button"
                                        onClick={() => {
                                            if (comment.includes(chip)) {
                                                setComment(prev => prev.replace(chip, '').trim());
                                            } else {
                                                setComment(prev => (prev.trim() ? `${prev.trim()} ${chip}` : chip));
                                            }
                                        }}
                                        style={{
                                            padding: '4px 8px',
                                            fontSize: '0.78rem',
                                            borderRadius: '6px',
                                            border: comment.includes(chip) ? '1px solid #3b82f6' : '1px solid #374151',
                                            background: comment.includes(chip) ? 'rgba(59, 130, 246, 0.25)' : '#1f2937',
                                            color: comment.includes(chip) ? '#93c5fd' : '#9ca3af',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {comment.includes(chip) ? `✓ ${chip}` : `+ ${chip}`}
                                    </button>
                                ))}
                            </div>

                            <textarea
                                id="comment"
                                rows="4"
                                placeholder="Click quick comments above or type your own review..."
                                value={comment}
                                onChange={(e) =>
                                    setComment(
                                        e.target.value
                                    )
                                }
                                required
                            />

                        </div>



                        {/* ==================================
                            SUBMIT
                        ================================== */}

                        <button
                            type="submit"
                            className="feedback-submit"
                            disabled={loading}
                        >

                            {loading
                                ? "Submitting..."
                                : "Submit Feedback"
                            }

                        </button>


                    </form>

                </section>

            </main>

        </div>

    );

}

export default Feedback;