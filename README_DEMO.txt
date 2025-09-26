TripTrio DEMO mode

This package contains a built-in Next.js API route at /api/search that serves mock results.
Set the environment variable NEXT_PUBLIC_API_URL to "/api" when deploying (Vercel -> Settings -> Environment Variables).
Then deploy the /web folder to Vercel.

To switch to real data later, deploy the /server folder separately and change NEXT_PUBLIC_API_URL to that server's URL.