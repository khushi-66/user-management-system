import { Link } from "react-router-dom";
import { useUser } from "../components/UserProvider";
import { useEffect } from "react";

export function Verified()
{
   const { fetchNotifications} = useUser();

    useEffect(()=>{
      fetchNotifications();
    });
     return (
    <div className="container text-center mt-5">
      <div className="card shadow p-5">
        <h1 className="text-success">✅ Email Verified</h1>

        <p className="mt-3">
          Your email has been verified successfully.
        </p>

        <p className="text-muted">
          You can now login in to your account.
        </p>

        <Link to="/login" className="btn btn-success mt-3">
          Go to LogIn
        </Link>
      </div>
    </div>
  );
}