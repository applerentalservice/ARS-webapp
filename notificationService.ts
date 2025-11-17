import { Ride, User } from '../types';

const ADMIN_RECIPIENTS = [
    'applerentalservice@gmail.com',
    'ops-team@applebike.com',
];

/**
 * Simulates sending a booking notification email to administrators.
 * @param booking - The ride/booking details.
 */
export const sendBookingNotificationToAdmins = (booking: Ride): void => {
    console.log(`[Email Service] Sending notification to Admins for booking ID: ${booking.id}`);
    const bookingTime = new Date(booking.startTime).toLocaleString();
    const subject = `[New Booking] ${booking.vehicle.name} - ID: ${booking.id}`;
    const body = `
        A new ride has been booked.
        
        Details:
        - Vehicle: ${booking.vehicle.name}
        - Scheduled For: ${bookingTime}
        - Duration: ${booking.durationHours} hours
        - Amount: ₹${booking.cost?.toFixed(2)}
        - User ID: ${booking.userId}
    `;
    
    ADMIN_RECIPIENTS.forEach(adminEmail => {
        console.log(`  -> Email to: ${adminEmail}`);
        console.log(`     Subject: ${subject}`);
        console.log(`     Body: ${body.replace(/\s+/g, ' ').trim()}`);
    });
    console.log('[Email Service] All admin notifications dispatched.');
};


/**
 * Simulates sending a booking confirmation email to the customer.
 * @param user - The user who made the booking.
 * @param booking - The ride/booking details.
 */
export const sendBookingConfirmationToCustomer = (user: User, booking: Ride): void => {
    console.log(`[Email Service] Sending confirmation to customer for booking ID: ${booking.id}`);
    const bookingTime = new Date(booking.startTime).toLocaleString();
    const subject = `Your Apple Bike Rental Booking is Confirmed!`;
    const body = `
        Hi ${user.name},

        Your booking for the ${booking.vehicle.name} is confirmed!
        
        Details:
        - Scheduled For: ${bookingTime}
        - Duration: ${booking.durationHours} hours
        - Amount Paid: ₹${booking.cost?.toFixed(2)}
        - Booking ID: ${booking.id}

        Thank you for choosing Apple Bike Rental!
    `;
    
    console.log(`  -> Email to: ${user.email}`);
    console.log(`     Subject: ${subject}`);
    console.log(`     Body: ${body.replace(/\s+/g, ' ').trim()}`);
    console.log('[Email Service] Customer confirmation sent.');
};