import { useState, useEffect } from "react";
import DepartmentCard from "../../component/departmentCard/DepartmentCard";
import "./Departments.css";
import SearchBox from "../../component/searchBox/SearchBox";
import { useDispatch, useSelector } from "react-redux";
import { fetchDepartment } from "../../features/departmentSlice/DepartmentSlice";
import { STRINGS } from "../../constants/strings";

const Departments = () => {
    const dispatch = useDispatch();
  const { data, loading, error } = useSelector((state) => state.department);
    const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchDepartment());
  }, [dispatch])

  if (loading) return <p>{STRINGS.LOAD_DEPT}</p>
  if (error) return <p>{STRINGS.ERROR}: {error}</p>

    const filteredDepartments = (Array.isArray(data) ? data : []).filter(
    (department) => {
        const name = department.name || department.department_name || "";
        return name.toLowerCase().includes(search.toLowerCase());
    }
);

    return (
        <div className="departments-container">
            <div className="search-box">
                <SearchBox
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    } />
            </div>
            <div className="departments-grid">
                {filteredDepartments.map((department, index) => (
                    <DepartmentCard
                        key={department.department || department.department_id || index}
                        department={department}
                    />
                ))}
            </div>
        </div>
    );
}; 

export default Departments;