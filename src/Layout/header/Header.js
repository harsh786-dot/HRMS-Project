import React, { useState, useEffect } from "react";
import "./Header.css";
import { Bell, ChevronDown, MapPin } from "lucide-react";
import SearchBox from "../../component/searchBox/SearchBox";
import { Link, useLocation } from "react-router-dom";
import PAGE_DETAILS from "../../constants/PageDetails";
import Button from "../../component/button/Button";
import { useDispatch, useSelector } from "react-redux";
import { fetchWorkStatus } from "../../features/attendanceSlice/WorkStatusSlice";
import { clockIn, clockOut, fetchBreak, } from "../../features/headerSlice/headerSlice";
import { STRINGS } from "../../constants/strings";
import { fetchEmployees } from "../../features/employeeSlice/EmployeesSlice";

const Header = () => {
const dispatch = useDispatch();
  const location = useLocation();
  const { data: employees = [] } = useSelector((state) => state.employees);
  const { data } = useSelector((state) => state.workStatus);
  const [locations, setLocations] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [clockLoading, setClockLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [alreadyClockedOutToday, setAlreadyClockedOutToday] = useState(false);
  const [alreadyClockedIn, setAlreadyClockedIn] = useState(false);
  const [attendance, setAttendance] = useState(() => {
    const savedData = localStorage.getItem("employeeAttendance");
    return savedData
      ? JSON.parse(savedData)
      : {
        isClockedIn: false,
        isOnBreak: false,
        elapsedSeconds: 0,
        runningSince: null,
      };
  });
  const [seconds, setSeconds] = useState(0);
  const { isClockedIn, isOnBreak } = attendance;

  useEffect(() => {
  if (!employees.length) {
    dispatch(fetchEmployees());
  }
}, [dispatch, employees.length]);

const loginEmail = (
  sessionStorage.getItem("loginEmail") || ""
).trim().toLowerCase();

const loggedInEmployee = employees.find((employee) => {
  const employeeEmail = (employee.email || "")
    .trim()
    .toLowerCase();

  return employeeEmail === loginEmail;
});

const userName = loggedInEmployee?.name
  ? loggedInEmployee.name.split(" ")[0]
  : "User";

const designation = loggedInEmployee?.designation || "";
  useEffect(() => {
    localStorage.setItem(
      "employeeAttendance",
      JSON.stringify(attendance)
    );
  }, [attendance]);

  useEffect(() => {
    const loadWorkStatus = async () => {
      try {
        const response = await dispatch(fetchWorkStatus()).unwrap();
        console.log(
          "TODAY ATTENDANCE RECORD:",
          response?.attendance
        );
        const today = new Date().toISOString().split("T")[0];
        const employeeId = 278;
        const todayRecord = response?.attendance?.find(
          (item) =>
            Number(item.employee_id) === Number(employeeId) &&
            item.attendance_date === today
        );

        setAlreadyClockedOutToday(
          Boolean(todayRecord?.clock_out_at)
        );

        console.log("TODAY EMPLOYEE RECORD:", todayRecord);
        console.log("WORK STATUS RESPONSE:", response);
        const workStatus = response?.work_status;
        const isActive = workStatus?.is_checked_in === true;
        const isOnBreak = workStatus?.is_on_break === true;
        const workingSeconds = Number(
          workStatus?.working_seconds || 0
        );

        setAttendance({
          isClockedIn: isActive,
          isOnBreak: isActive && isOnBreak,
          elapsedSeconds: workingSeconds,
          runningSince: isActive && !isOnBreak
            ? Date.now()
            : null,
        });
        setSeconds(workingSeconds);
      } catch (error) {
        console.error("WORK STATUS ERROR:", error);
      } finally {
        setStatusLoaded(true);
      }
    };
    loadWorkStatus();
  }, [dispatch]);

  useEffect(() => {
    if (data) {
      console.log("Employee Work Status:", data);
    }
  }, [data]);

  useEffect(() => {
    if (!attendance.isClockedIn || attendance.isOnBreak) {
      setSeconds(attendance.elapsedSeconds);
      return;
    }

    const updateTimer = () => {
      const currentSeconds =
        attendance.elapsedSeconds +
        Math.floor(
          (Date.now() - attendance.runningSince) / 1000
        );
      setSeconds(currentSeconds);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [attendance]);

  const getLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Location not supported");
      return;
    }
    setLocationLoading(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          );
          if (!response.ok) {
            throw new Error("Unable to fetch address");
          }
          const result = await response.json();
          const address = result.address || {};
          const building =
            address.building ||
            address.amenity ||
            address.house_name ||
            address.residential ||
            result.name ||
            "";

          const area =
            address.neighbourhood ||
            address.residential ||
            address.suburb ||
            address.quarter ||
            address.city_district ||
            address.hamlet ||
            address.locality ||
            address.village ||
            address.road ||
            "";

          const city =
            address.city ||
            address.town ||
            address.village ||
            "Unknown City";

          const locationParts = [
            building,
            area,
            city,
          ].filter(Boolean);
          const uniqueParts = [...new Set(locationParts)];
          setLocations(
            uniqueParts.length
              ? uniqueParts.join(", ")
              : result.display_name || "Unknown Location"
          );
        } catch (error) {
          console.log("Location Error:", error);
          setLocationError("Unable to get location name");
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.log("Geolocation Error:", error);
        if (error.code === 1) {
          setLocationError("Please allow location permission");
        } else if (error.code === 2) {
          setLocationError("Location unavailable");
        } else if (error.code === 3) {
          setLocationError("Location request timeout");
        }
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  useEffect(() => {
    getLocation();
  }, []);
  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      secs.toString().padStart(2, "0"),
    ].join(":");
  };

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error("GPS ERROR:", error);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });
  };

  const getUserTimezone = () => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  };

  const handleClock = () => {
    if (!statusLoaded || clockLoading) return;
    setShowConfirm(true);
  };

  const confirmClockAction = async () => {
    setShowConfirm(false);
    setClockLoading(true);

    try {
      if (!attendance.isClockedIn) {
        const location = await getCurrentLocation();
        const timezone = getUserTimezone();

        const response = await dispatch(
          clockIn({ ...location, timezone })
        ).unwrap();

        console.log("CLOCK IN SUCCESS:", response);

      } else {
        const location = await getCurrentLocation();
        const timezone = getUserTimezone();

        const response = await dispatch(
          clockOut({ ...location, timezone })
        ).unwrap();

        console.log("CLOCK OUT SUCCESS:", response);
      }

      const updatedStatus = await dispatch(
        fetchWorkStatus()
      ).unwrap();

      const workStatus = updatedStatus?.work_status;
      const isActive = workStatus?.is_checked_in === true;
      const isOnBreak = workStatus?.is_on_break === true;
      const workingSeconds = Number(
        workStatus?.working_seconds || 0
      );

      setAttendance({
        isClockedIn: isActive,
        isOnBreak: isActive && isOnBreak,
        elapsedSeconds: workingSeconds,
        runningSince:
          isActive && !isOnBreak ? Date.now() : null,
      });

      setSeconds(workingSeconds);

    } catch (error) {
      console.error("CLOCK API FAILED:", error);

      const message =
        error?.message ||
        error?.data?.message ||
        error?.payload?.message ||
        "";

      if (
        message.includes("already used Clock In") ||
        message.includes("already clocked in")
      ) {
        setAlreadyClockedIn(true);
      }

    } finally {
      setClockLoading(false);
    }
  };

  const handleBreak = async () => {
    if (!attendance.isClockedIn || clockLoading) return;
    setClockLoading(true);
    try {
      const action = attendance.isOnBreak ? "end" : "start";
      console.log("BREAK ACTION:", action);
      const response = await dispatch(
        fetchBreak({
          action: attendance.isOnBreak ? "end" : "start",
          reason: attendance.isOnBreak ? "" : "Lunch",
        })
      ).unwrap();
      console.log("BREAK API SUCCESS:", response);
      const updatedStatus = await dispatch(
        fetchWorkStatus()
      ).unwrap();
      const workStatus = updatedStatus?.work_status;
      const isActive = workStatus?.is_checked_in === true;
      const isOnBreak = workStatus?.is_on_break === true;
      const workingSeconds = Number(
        workStatus?.working_seconds || 0
      );

      setAttendance({
        isClockedIn: isActive,
        isOnBreak: isActive && isOnBreak,
        elapsedSeconds: workingSeconds,
        runningSince:
          isActive && !isOnBreak ? Date.now() : null,
      });

      setSeconds(workingSeconds);
    } catch (error) {
      console.error("BREAK API FAILED:", error);
    } finally {
      setClockLoading(false);
    }
  };

  // const pageDetails = PAGE_DETAILS[location.pathname];
  const currentPage = PAGE_DETAILS[location.pathname]
    ? {
      ...PAGE_DETAILS[location.pathname],
      title:
        location.pathname === "/dashboard"
          ? `Hello, ${userName} 👋`
          : PAGE_DETAILS[location.pathname].title,
    }
    : {
      title: "Dashboard",
      breadcrumb: ["Dashboard"],
    };
  const breadcrumb = currentPage.breadcrumb || [];

  return (
    <header className="header">
      <div className="header-left">
        <h2>{`Hello, ${userName} 👋`}</h2>

        <div className="breadcrumb">
          {currentPage.subtitle ? (
            <span>{currentPage.subtitle}</span>
          ) : (
            breadcrumb.map((item, index) => (
              <React.Fragment key={item}>
                {index > 0 && (
                  <span className="breadcrumb-separator">
                    &gt;
                  </span>
                )}
                <span
                  className={
                    index === breadcrumb.length - 1
                      ? "active"
                      : ""
                  }
                >
                  {item}
                </span>
              </React.Fragment>
            ))
          )}
        </div>
      </div>

      <div className="clock-container">
        <div className="location-info">
          <MapPin size={20} color="#3FC28A" />

          <div>
            <h4>
              {locationLoading
                ? "Fetching location..."
                : locations || "Location unavailable"}
            </h4>
            {locationError && (
              <p style={{ color: "red", fontSize: "12px" }}>
                {locationError}
              </p>
            )}
          </div>
        </div>

        <Button
          text={
            !statusLoaded
              ? "Loading..."
              : clockLoading
                ? "Please wait..."
                : isClockedIn
                  ? "Clock Out"
                  : "Clock In"
          }
          width="150px"
          height="50px"
          backgroundColor={
            isClockedIn ? "#E74C3C" : "#3FC28A"
          }
          border="none"
          color="#ffffff"
          borderRadius="10px"
          className="clock-btn"
          onClick={handleClock}
          disabled={!statusLoaded || clockLoading}
        />

        <div className="timer">
          {formatTime(seconds)}
        </div>

        <Button
          icon=""
          text={isOnBreak ? "Resume" : "Break"}
          width="120px"
          height="50px"
          backgroundColor="#EFBE12"
          border="none"
          color="#ffffff"
          borderRadius="10px"
          className="break-btn"
          onClick={handleBreak}
          disabled={!isClockedIn || clockLoading}
        />
        <div className="search-box">
          <SearchBox />
        </div>

        <button className="notification-btn">
          <Link to="/dashboard/notifications">
            <Bell size={25} />
          </Link>
        </button>

        <div className="profile">
          <img
            src={loggedInEmployee?.profile_image}
            alt={userName}
          />
          <div className="profile-info">
            <h4>{userName}</h4>
            <p>{designation}</p>
          </div>

          <Link to="/dashboard/myprofile">
            <ChevronDown size={20} />
          </Link>
        </div>
      </div>
      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-modal">
            <h3>
              {STRINGS.CONFIRM} {attendance.isClockedIn ? "Clock Out" : "Clock In"}
            </h3>

            <p>
              {STRINGS.CONFRIM_SURE}{" "}
              {attendance.isClockedIn ? "Clock Out" : "Clock In"}?
            </p>

            <div className="confirm-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowConfirm(false)}
              >
                {STRINGS.BTN_CANCLE}
              </button>

              <button
                className="confirm-btn"
                onClick={confirmClockAction}
              >
                {STRINGS.YES}, {attendance.isClockedIn ? "Clock Out" : "Clock In"}
              </button>
            </div>
          </div>
        </div>
      )}
      {alreadyClockedIn && (
        <div className="confirm-overlay">
          <div className="confirm-modal">
            <h3>{STRINGS.ALREADY}</h3>

            <p>
              {STRINGS.ALREADY_USED}
            </p>

            <div className="confirm-buttons">
              <button
                className="confirm-btn"
                onClick={() => setAlreadyClockedIn(false)}
              >
                {STRINGS.OK}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;