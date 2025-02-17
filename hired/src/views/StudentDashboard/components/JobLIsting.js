import React from "react";

const JobListing = () => {
  return (
    <>
      <div className="right-content">
        <div className="right-content-header">
          <div className="container">
            <div className="row job-listing-row">
              <div className="col-md-3 col-12 col-sm-12 col-lg-3">
                <span className="right-content-h1">Available Jobs</span>
              </div>
              <div className="col-md-3 col-12 col-sm-12 col-lg-3"></div>
              <div className="col-md-4 col-12 col-sm-12 col-lg-4"></div>
              <div className="col-md-2 col-12 col-sm-12 col-lg-2">
                <span className="total-jobs" style={{
                    textAlign: "right"
                }}>Total Jobs = 110</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobListing;
