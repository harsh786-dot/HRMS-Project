import "./LeaveBalance.css";
import { useEffect } from "react";
import { useDispatch,useSelector } from "react-redux";
import { fetchLeaveType } from "../../../features/applyLeaveSlice/ApplyLeaveSlice";

const LeaveBalance = () => {

    const dispatch = useDispatch();
    const { data, loading, error } = useSelector((state) => state.leaveType);

     useEffect(() => {
        dispatch(fetchLeaveType());
      }, [dispatch])
    
      if (loading) return <p>Loading Employees...</p>
      if (error) return <p>Error: {error}</p>
  return (
    <>
            <div className="leave-balance">
              Leave Balance{" "}
              <span>(Calendar Year - 2026)</span>
            </div>

            <div className="leave-list">
              {data.map((leave) => (
                <div
                  className="leave-card"
                  key={leave.code}
                >
                  <div className="leave-card-header">
                    <h2 style={{ color: leave.color }}>
                      {leave.code}
                    </h2>

                    <p style={{ color: leave.color }}>
                      {leave.name}
                    </p>
                  </div>

                  <div className="leave-card-body">
                    <h3>{leave.balance}</h3>

                    <p className="balance-label">
                      Balance
                    </p>

                    <p className="leave-details">
                      Granted: {leave.granted}
                      <span>|</span>
                      Used: {leave.used}
                    </p>

                    <p className="leave-entitlement">
                      Entitlement: {leave.entitlement}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="leave-granted">
              <h4>
                Granted: <span>28</span>
              </h4>

              <h4>
                Used: <span>8</span>
              </h4>

              <h4>
                Balanced: <span>20</span>
              </h4>
            </div>

            <div className="leave-star">
              <p>
                *Leaves are accrued periodically. Click on a
                card to view its ledger.
              </p>
            </div>
          </>

  )
}

export default LeaveBalance
