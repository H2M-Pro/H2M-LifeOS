
import { useEffect, useState } from "react";

import {
  getReviewData,
  subscribeToReviewUpdates,
} from "./reviewStorage";

// Load review data.
function loadReviewData() {
  const weekly = getReviewData("weekly", []);
  const monthly = getReviewData("monthly", []);
  const quarterly = getReviewData("quarterly", []);
  const annual = getReviewData("annual", null);

  return {
    weekly: Array.isArray(weekly) ? weekly : [],
    monthly: Array.isArray(monthly) ? monthly : [],
    quarterly: Array.isArray(quarterly) ? quarterly : [],
    annual:
      annual && typeof annual === "object" ? annual : null,
  };
}

// Calculate average rating.
function getAverageRating(records) {
  const ratings = records
    .map((record) => Number(record.rating))
    .filter(
      (rating) =>
        Number.isFinite(rating) &&
        rating > 0 &&
        rating <= 10
    );

  if (ratings.length === 0) return "—";

  const average =
    ratings.reduce((total, rating) => total + rating, 0) /
    ratings.length;

  return average.toFixed(1);
}

// Get latest review date.
function getLatestDate(records) {
  const dates = records
    .map(
      (record) =>
        record.updatedAt ||
        record.createdAt ||
        record.date
    )
    .filter(Boolean)
    .map((date) => new Date(date))
    .filter((date) => !Number.isNaN(date.getTime()));

  if (dates.length === 0) return "No reviews yet";

  dates.sort((a, b) => b.getTime() - a.getTime());

  return dates[0].toLocaleDateString();
}

function ReviewDashboard() {
  // Dashboard visibility.
  const [isOpen, setIsOpen] = useState(false);

  // Review data.
  const [reviewData, setReviewData] = useState(loadReviewData);

  // Synchronize dashboard data.
  useEffect(() => {
    function refreshDashboard() {
      setReviewData(loadReviewData());
    }

    const unsubscribe =
      subscribeToReviewUpdates(refreshDashboard);

    refreshDashboard();

    return unsubscribe;
  }, []);

  // Review categories.
  const reviewTypes = [
    {
      key: "weekly",
      title: "Weekly Reviews",
      description: "Track consistency and weekly progress.",
      records: reviewData.weekly,
    },
    {
      key: "monthly",
      title: "Monthly Reviews",
      description: "Evaluate monthly performance and growth.",
      records: reviewData.monthly,
    },
    {
      key: "quarterly",
      title: "Quarterly Reviews",
      description: "Evaluate quarterly objectives and milestones.",
      records: reviewData.quarterly,
    },
  ];

  // Total reviews.
  const totalReviews =
    reviewData.weekly.length +
    reviewData.monthly.length +
    reviewData.quarterly.length +
    (reviewData.annual ? 1 : 0);

  // Review card statistics.
  const reviewCards = reviewTypes.map((item) => ({
    ...item,
    rating: getAverageRating(item.records),
    latest: getLatestDate(item.records),
  }));

  return (
    <section className="review-dashboard">

      {/* COLLAPSIBLE DASHBOARD HEADER */}

      <button
        type="button"
        className="review-dashboard-toggle"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-controls="review-dashboard-content"
      >
        <div className="review-dashboard-header">

          <div>
            <span className="review-dashboard-eyebrow">
              PROGRESS MONITORING
            </span>

            <h2>2027 Review Dashboard</h2>

            <p>
              Monitor my reflection and evaluation activity
              throughout the year.
            </p>
          </div>

          {/* <span className="review-dashboard-year">
            2027
          </span> */}

        </div>

        <span className="review-dashboard-toggle-icon">
          {isOpen ? "−" : "+"}
        </span>
      </button>

      {/* DASHBOARD CONTENT */}

      {isOpen && (
        <div
          id="review-dashboard-content"
          className="review-dashboard-content"
        >

          {/* Summary Statistics */}

          <div className="review-dashboard-summary">

            <div className="review-dashboard-stat">
              <span>Total Reviews</span>
              <strong>{totalReviews}</strong>
            </div>

            <div className="review-dashboard-stat">
              <span>Weekly</span>
              <strong>{reviewData.weekly.length}</strong>
            </div>

            <div className="review-dashboard-stat">
              <span>Monthly</span>
              <strong>{reviewData.monthly.length}</strong>
            </div>

            <div className="review-dashboard-stat">
              <span>Quarterly</span>
              <strong>{reviewData.quarterly.length}</strong>
            </div>

          </div>

          {/* Review Cards */}

          <div className="review-dashboard-grid">

            {reviewCards.map((item) => (
              <article
                className="review-dashboard-card"
                key={item.key}
              >

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <div className="review-dashboard-card-details">

                  <div>
                    <span>Reviews recorded</span>
                    <strong>{item.records.length}</strong>
                  </div>

                  <div>
                    <span>Average rating</span>
                    <strong>{item.rating}</strong>
                  </div>

                  <div>
                    <span>Latest review</span>
                    <strong>{item.latest}</strong>
                  </div>

                </div>

              </article>
            ))}

            {/* End-of-Year Review Summary */}

            <article className="review-dashboard-card annual-review-card">

              <h3>End-of-Year Review</h3>

              <p>
                Complete your final evaluation of 2027.
              </p>

              <div className="review-dashboard-card-details">

                <div>
                  <span>Status</span>

                  <strong>
                    {reviewData.annual ? "Completed" : "Pending"}
                  </strong>
                </div>

                <div>
                  <span>Final rating</span>

                  <strong>
                    {reviewData.annual?.rating
                      ? `${reviewData.annual.rating}/10`
                      : "—"}
                  </strong>
                </div>

                <div>
                  <span>Last updated</span>

                  <strong>
                    {reviewData.annual?.updatedAt
                      ? new Date(
                          reviewData.annual.updatedAt
                        ).toLocaleDateString()
                      : "Not completed"}
                  </strong>
                </div>

              </div>

            </article>

          </div>

          {/* Review Principle */}

          <div className="review-dashboard-note">

            <strong>Review Principle</strong>

            <p>
              Consistent reflection helps identify progress,
              challenges and areas requiring improvement.
              Record your reviews honestly and use them to
              guide your next actions.
            </p>

          </div>

        </div>
      )}

    </section>
  );
}

export default ReviewDashboard;
