


export default function Modal({
  show,
  onClose,
  onConfirm,
  title,
  message,
  type = "success",
  darkmode
}) {

  if (!show) return null;

  const headerClass =
    type === "success"
      ? "bg-success text-light"
      : type === "error"
      ? "bg-danger text-light"
      : type === "warning"
      ? "bg-warning text-dark"
      : type === "confirm"
      ? "text-light"
      : "bg-primary text-light";

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">

            {/* Modal Header */}
            <div
              className={`modal-header ${headerClass}`}
              style={
                type === "confirm"
                  ? { backgroundColor: "#475569" }
                  : {}
              }
            >
              <h5 className="modal-title">{title}</h5>

              <button
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>


            {/* Modal Body */}
            <div
              className={`modal-body ${
                darkmode ? "bg-dark text-light" : ""
              }`}
            >
              <p className="mb-0">{message}</p>
            </div>


            {/* Modal Footer */}
            <div
              className={`modal-footer ${
                darkmode ? "bg-dark" : ""
              }`}
            >

              {onConfirm ? (
                <>
                  {/* Cancel Button */}
                  <button
                    className="btn btn-secondary"
                    onClick={onClose}
                  >
                    Cancel
                  </button>

                  {/* Confirm Button */}
                  <button
                    className={`btn ${
                      type === "confirm"
                        ? "btn-danger"
                        : darkmode
                        ? "btn-outline-light"
                        : "btn-primary"
                    }`}
                    onClick={onConfirm}
                  >
                  {title === "Confirm Account Deletion"
    ? "Delete Account"
    : title === "Confirm Logout"
    ? "Yes, Logout"
    : "Confirm"}
                     
                  </button>
                </>
              ) : (

                /* OK Button */
                <button
                  className={`btn ${
                    darkmode
                      ? "btn-outline-light"
                      : "btn-primary"
                  }`}
                  onClick={onClose}
                >
                  OK
                </button>

              )}

            </div>

          </div>
        </div>
      </div>

      {/* Modal Backdrop */}
      <div className="modal-backdrop fade show"></div>
    </>
  );
}
