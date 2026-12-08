- **BoursoBank connections ask for the app validation again instead of failing every sync (#845).**
  BoursoBank's strong-authentication page now carries the logout link, so a login or a stored
  session waiting on `/securisation` read as signed in: the app push was never sent, reconnecting
  did not help, and every sync failed with `UPSTREAM_FORMAT_CHANGED`. The connector now decides on
  where the home page request ends: a login that lands on `/securisation` sends the app push, and a
  stored session parked there reads as expired, so the member is asked to reconnect. Same fix in
  the sidecar and the in-process connector.
