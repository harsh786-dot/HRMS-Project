import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./LeaveApplications.css";
import { useDispatch, useSelector } from "react-redux";
import { fetchLeaveHistory } from "../../../features/leaveSlice/LeaveSlice";

const tabs = [
    "All",
    "Pending Approval",
    "Approved",
    "Rejected",
    "Cancelled",
];

const LeaveApplications = () => {

    const dispatch = useDispatch();
    const { data, loading, error } = useSelector((state) => state.leaveHistory);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("All");
    const [activeLeaveType, setActiveLeaveType] = useState("All Leave Types");

    const filteredLeaves = (Array.isArray(data) ? data : []).filter((leave) => {
        const status = String(leave.status || "").trim().toLowerCase();
        const selectedStatus = activeTab.trim().toLowerCase();
        const matchesStatus =
            activeTab === "All" ||
            status === selectedStatus ||
            (selectedStatus === "pending approval" && status === "pending");

        const matchesType =
            activeLeaveType === "All Leave Types" ||
            leave.leave_type === activeLeaveType;
        return matchesStatus && matchesType;
    });

      useEffect(() => {
        dispatch(fetchLeaveHistory());
      }, [dispatch]);
    
      if (loading) return <p>Loading Employees...</p>
      if (error) return <p>Error: {error}</p>

    return (
        <div className="leave-page">
            {/* Leave Applications Table */}
            <section className="leave-applications">
                <div className="leave-header">
                    <div className="leave-tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                className={`leave-tab ${
                                    activeTab === tab ? "active" : ""
                                }`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <select
                        className="leave-type-btn"
                        value={activeLeaveType}
                        onChange={(e) =>
                            setActiveLeaveType(e.target.value)
                        }
                        aria-label="Filter by leave type"
                    >
                        <option>All Leave Types</option>
                        <option>Casual Leave</option>
                        <option>Sick Leave</option>
                        <option>Earned Leave</option>
                    </select>
                </div>

                <div className="leave-table">
                    <div className="leave-table-header">
                        <span>Leave Type</span>
                        <span>Date Range</span>
                        <span>Days</span>
                        <span>Status</span>
                        <span>Action Details</span>
                        <span>Action</span>
                    </div>

                    {filteredLeaves.length > 0 ? (
                        filteredLeaves.map((leave) => (
                            <div className="leave-app-row" key={leave.id}>
                                <span className="leave-name">
                                    <span
                                        className={`leave-dot ${leave.status
                                            .toLowerCase()
                                            .replaceAll(" ", "-")}`}
                                    />
                                    {leave.reason}
                                </span>

                                <span>{leave.start_date}</span>
                                <span>{leave.days}</span>

                                <span>
                                    <span
                                        className={`status-badge ${leave.status
                                            .toLowerCase()
                                            .replaceAll(" ", "-")}`}
                                    >
                                        {leave.status}
                                    </span>
                                </span>

                                <div className="leave-action-details">
                                    <span>{leave.reporting_manager}</span>
                                    <small>
                                        {leave.actionDate !== "-"
                                            ? leave.actionDate
                                            : "No action yet"}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="view-detail-btn"
                                    onClick={() => navigate("/dashboard/leaveReason")}>
                                    View Detail
                                </button>
                            </div>
                        ))
                    ) : (
                        <p className="no-leaves">
                            No leave applications found.
                        </p>
                    )}
                </div>
            </section>
           
        </div>
    );
};

export default LeaveApplications;
