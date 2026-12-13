/* =====================================================================
   Al-Amirat Pharmacy — settings
   ---------------------------------------------------------------------
   While "firebase.apiKey" below is empty, the site runs in DEMO MODE:
   the admin account and the products are saved in this browser only
   (good for showing the idea on one phone).

   To make products appear for every visitor, create a free Firebase
   project and paste its web config here — see README.md for the steps.
   ===================================================================== */
window.AMIRAT_CONFIG = {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },
  whatsapp: "9647727711007",   // orders go to this number (country code, no +)
  deliveryFee: 3000,           // IQD
  freeDeliveryFrom: 50000      // IQD — order total that gets free delivery
};
