import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';

const INITIAL_PREVIEW_PARCELS = [
  {
    _id: 'preview-1',
    trackingId: 'SP1796718001001',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    _id: 'preview-2',
    trackingId: 'SP1796718001002',
    destinationCity: 'Pune',
    weightKg: 4.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 140,
  },
  {
    _id: 'preview-3',
    trackingId: 'SP1796718001003',
    destinationCity: 'Surat',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    _id: 'preview-4',
    trackingId: 'SP1796718001004',
    destinationCity: 'Vadodara',
    weightKg: 3,
    serviceType: 'standard',
    status: 'delivered',
    charge: 110,
  },
  {
    _id: 'preview-5',
    trackingId: 'SP1796718001005',
    destinationCity: 'Rajkot',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PREVIEW_PARCELS);

  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
  }

  return (
    <main className="sp-container">
      <section className="sp-page-banner">
        <div>
          <span className="sp-banner-kicker">Customer Consignments</span>
          <h1>My Parcels</h1>
          <p>Track dispatch status, review express tags and tariffs, and manage active bookings.</p>
        </div>
        <Link to="/book" className="sp-btn sp-btn-primary">
          + Book New Parcel
        </Link>
      </section>

      <section className="sp-parcel-grid">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </section>
    </main>
  );
}
