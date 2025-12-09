import React from 'react';

const CompareCard = ({ item }) => {
    return (
        <div className="compare-card">
            <div className="card-header">
                <span className="store-badge">{item.site}</span>
            </div>
            <h3 className="product-name">{item.name}</h3>
            <div className="price-tag">{item.price}</div>
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="buy-btn">
                Buy Now
            </a>
        </div>
    );
};

export default CompareCard;
