import React from 'react';

const Terms = () => {
  return (
    <div className="container py-5 mt-5">
      <div className="card shadow p-4 border-0">
        <h2 className="text-primary fw-bold mb-4">Terms and Conditions for SHOFY</h2>
        
        <section className="mb-4">
          <h5>1. Platform Usage</h5>
          <p className="text-muted small">
            SHOFY is a marketplace for computing and electronic products. Users must provide 
            accurate information when uploading products for sale.
          </p>
        </section>

        <section className="mb-4">
          <h5>2. Payments & M-Pesa</h5>
          <p className="text-muted small">
            All transactions are processed securely. When using M-Pesa, ensure you use the 
            correct Kenyan phone format to avoid payment delays.
          </p>
        </section>

        <section className="mb-4">
          <h5>3. Electronic Warranty & Returns</h5>
          <p className="text-muted small">
            As a marketplace, warranties are provided by the individual sellers unless 
            otherwise stated. Buyers should inspect electronics (Laptops, Phones) 
            immediately upon delivery.
          </p>
        </section>

        <section className="mb-4">
          <h5>4. User Accounts</h5>
          <p className="text-muted small">
            You are responsible for maintaining the confidentiality of your sign-in 
            credentials and password.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Terms;