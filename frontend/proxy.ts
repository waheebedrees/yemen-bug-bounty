// import { NextResponse, NextRequest } from 'next/server'
 
// // This function can be marked `async` if using `await` inside
// export function proxy(request: NextRequest) {

//   const { pathname } = request.nextUrl;

//     if (
//         pathname.startsWith('/_next') ||
//         pathname.startsWith('/api') ||
//         pathname.startsWith('/static') ||
//         pathname.includes('.') // files with extensions
//     ) {
//         return NextResponse.next();
//     }

//       // Auth routes - redirect to dashboard if already authenticated
//     const authRoutes = ['/auth/login', '/auth/register'];
//     if (authRoutes.some(route => pathname.startsWith(route))) {
//         const sessionCookie = request.cookies.get('session_token');
//         // if (sessionCookie) {
//         //     return NextResponse.redirect(new URL('/dashboard', request.url));
//         // }
//     }

//     // Protected routes - require authentication
//     const protectedRoutes = ['/dashboard'];
//     if (protectedRoutes.some(route => pathname.startsWith(route))) {
//         const sessionCookie = request.cookies.get('session_token');

//         if (!sessionCookie) {
//             const loginUrl = new URL('/auth/login', request.url);
//             loginUrl.searchParams.set('redirect', pathname);
//             return NextResponse.redirect(loginUrl);
//         }


//     }

//     return NextResponse.next();
// }
 
// export const config = {
//       matcher: [
//         /*
//          * Match all request paths except:
//          * - _next/static (static files)
//          * - _next/image (image optimization files)
//          * - favicon.ico (favicon file)
//          * - public folder
//          */
//         '/((?!_next/static|_next/image|favicon.ico|public).*)',
//     ],
// }

import { NextResponse, NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes – backend handles authentication
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Skip static files and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') // files with extensions
  ) {
    return NextResponse.next();
  }

  // Auth routes – redirect to dashboard if already authenticated
  const authRoutes = ['/auth/login', '/auth/register'];
  if (authRoutes.some(route => pathname.startsWith(route))) {
    const sessionCookie = request.cookies.get('session_token');
    if (sessionCookie) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Protected routes – require authentication
  const protectedRoutes = ['/dashboard'];
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    const sessionCookie = request.cookies.get('session_token');
    if (!sessionCookie) {
      const loginUrl = new URL('/', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Exclude API, static files, and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
}