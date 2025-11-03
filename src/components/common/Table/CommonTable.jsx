import React, { useState, useEffect, useRef } from "react";
import "@src/components/common/Table/Table.scss";
import { AUTH_CONSTANT } from "@src/constants/ui-constants";
import PropTypes from "prop-types";
import { useMediaQuery } from "react-responsive";

const CommonTable = ({
  data = [],
  columns,
  customRender,
  totalPages,
  setCurrentPage,
  currentPage,
  nameKey = "fullName",
}) => {
  const tbodyRef = useRef(null);
  const [isScrolled80, setIsScrolled80] = useState(false);
  const isMobile = useMediaQuery({ query: "(max-width: 768px)" });

  const handleScroll = () => {
    const tbody = tbodyRef.current;
    if (!tbody) return;

    const scrollPosition = tbody.scrollTop;
    const tbodyHeight = tbody.scrollHeight - tbody.clientHeight;
    if (scrollPosition / tbodyHeight >= 0.8 && !isScrolled80) {
      setCurrentPage((prevPage) => {
        return prevPage + 1;
      });
      if (totalPages > currentPage) {
        tbodyRef.current.scrollTop = 0;
      }
      setIsScrolled80(true);
    } else if (scrollPosition / tbodyHeight < 0.8 && isScrolled80) {
      setIsScrolled80(false);
    }
  };

  useEffect(() => {
    const tbody = tbodyRef.current;
    if (tbody) {
      tbody.addEventListener("scroll", handleScroll);
    }
    return () => {
      if (tbody) {
        tbody.removeEventListener("scroll", handleScroll);
      }
    };
  }, [isScrolled80, totalPages, currentPage]);

  if (data.length === 0) {
    return (
      <div className="no-result-container">
        <h2>{AUTH_CONSTANT.NO_USERS_FOUND}</h2>
      </div>
    );
  }
  return (
    <div className="table-wrapper">
      {!isMobile ? (
        <table className="table-content">
          <thead className="table-header">
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="table-body" ref={tbodyRef} onScroll={handleScroll}>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col) => (
                  <td key={`${rowIndex}-${col.key}`}>
                    {col.render
                      ? col.render(row)
                      : customRender
                        ? customRender(row, col)
                        : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="mobile-cards-container" ref={tbodyRef} onScroll={handleScroll}>
          {data.map((row, rowIndex) => {
            const nameColumn = columns.find((col) => col.key === nameKey);
            const actionColumn = columns.find((col) => col.key === "actions");

            let displayName = "---";
            if (nameColumn) {
              if (nameColumn.render) {
                displayName = nameColumn.render(row);
              } else if (customRender) {
                displayName = customRender(row, nameColumn);
              } else {
                displayName = row[nameColumn.key] || "---";
              }
            }

            return (
              <div key={rowIndex} className="mobile-card">
                <div className="card-field">
                  <span className="card-label">
                    {nameColumn?.label || "Name"}
                  </span>
                  <span className="card-value">{displayName}</span>
                </div>

                {actionColumn && (
                  <div className="card-actions">
                    {actionColumn.render
                      ? actionColumn.render(row)
                      : customRender
                        ? customRender(row, actionColumn)
                        : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

CommonTable.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object),
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      render: PropTypes.func,
    })
  ).isRequired,
  customRender: PropTypes.func,
  totalPages: PropTypes.number,
  setCurrentPage: PropTypes.func,
  currentPage: PropTypes.number,
  nameKey: PropTypes.string,
};

export default CommonTable;
