import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./DepartmentCard.css";

const DepartmentCard = ({ department }) => {
    const navigate = useNavigate();

    return (
        <div className="department-card">
            <div className="department-card-header">
                <div>
                    <h3>{department.department}</h3>
                    <p>{department.members_count } Members</p>
                </div>
                <button
                    className="view-all-btn"
                    onClick={() =>
                        navigate(
                            `/dashboard/department/${encodeURIComponent(department.department)}`
                        )}>View All
                </button>
            </div>

            <div className="department-employees">
                 {(department.employees || []).map((employee) => (
                    <div className="department-employee">
                        <div className="employee-info">
                            <img src={employee.profile_image} alt={employee.name}/>

                            <div>
                                <h4>{employee.name}</h4>
                                <p>{employee.designation}</p>
                            </div>

                        </div>
                        <ChevronRight size={16} /> 
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DepartmentCard;