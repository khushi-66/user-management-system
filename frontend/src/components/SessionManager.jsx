

import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { themeContext } from "./ThemeProvider";
import Modal from "./Modal";
import axios from "axios";
import axiosInstance from "../api/axiosInstance";

export default function SessionManager() {
    const navigate = useNavigate();
    const { darkmode } = useContext(themeContext);

    const [showModal, setShowModal] = useState(false);

useEffect(

    
    () => { 

        
        const checkTokenExpiry = () => {


             const token = localStorage.getItem("token"); // No token → nothing to check 
             if (!token) { return; } 
             try { 
                // JWT payload decode
                 const payload = JSON.parse( atob(token.split(".")[1]) ); 
                 const expiryTime = payload.exp * 1000;
                  const currentTime = Date.now(); 
                  if (currentTime >= expiryTime) 
                    { 
                        const saveLogout=async ()=>{
           const user= JSON.parse(localStorage.getItem("user"));
           console.log(user.logId);
           try{
            console.log(" JWT TOKEN EXPIRED");
      const resp=await axios.get(`http://localhost:9090/session-expired/${user.logId}`);
       console.log("session response = ",resp.data.status);
            if(resp.data.status==="successfull"){
                         setShowModal(true); }
 }catch(error){
          console.log(error);}
}

              saveLogout();
 } 
                        } catch (error) {
                        console.error("Invalid JWT token:", error);
                          } 
                    }; 
                    // Check immediately
                     checkTokenExpiry(); 
                     
                     // Check every 30 seconds
                      const interval = setInterval(
                        () => { checkTokenExpiry(); }, 30000);
                         return () => {
                             clearInterval(interval);
                             };
                             }, []);

useEffect(() => {
     const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user"));
     if (!token || !user?.logId) return;

    const sendHeartbeat=async ()=>{
 if(document.visibilityState!=="visible") return;
 try{
   const resp=await axiosInstance.post(
        `/heartbeat/${user.logId}`
    );
    console.log("Heartbeat response:", resp.data.status);
 }catch(error){
    console.error("Error sending heartbeat:", error);
 }
    }

    sendHeartbeat(); // Send immediately
    const interval=setInterval(()=>{
        sendHeartbeat();
    },    1* 60 * 1000);
    
    return () => clearInterval(interval);
    },[]);


    useEffect(() => {
        console.log("SESSION MANAGER MOUNTED");

        const handleSessionExpired = () => {
            console.log("SESSION EXPIRED EVENT RECEIVED");

            setShowModal(true);
        };

        window.addEventListener("jwt-expired", handleSessionExpired);

        return () => {
            window.removeEventListener("jwt-expired", handleSessionExpired);
        };
    }, []);

    const handleOk = () => {
        console.log("OK CLICKED");

        // Clear session data
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("notifications");

        // Close modal
        setShowModal(false);

        // Go to login
        navigate("/login", { replace: true });
    };

    return (
        <Modal
            show={showModal}
            onClose={handleOk}
            title="Session Expired"
            message="Your session has expired due to inactivity. You have been automatically logged out for security reasons. Please log in again to continue."
            type="error"
            darkmode={darkmode}
        />
    );
}