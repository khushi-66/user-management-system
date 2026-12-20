

package com.isrdc.filters;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.isrdc.jwts.JwtService;
import com.isrdc.services.AuthService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AppFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtServ;

    @Autowired
    private AuthService userServ;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        System.out.println("========== JWT FILTER START ==========");
        System.out.println("Request URI: " + request.getRequestURI());
        System.out.println("Request Method: " + request.getMethod());

        try {

            if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
                filterChain.doFilter(request, response);
                return;
            }

            String authHdr = request.getHeader("Authorization");
            String token = null;
            String username = null;

            if (authHdr != null && authHdr.startsWith("Bearer ")) {

                token = authHdr.substring(7);

                try {
                    username = jwtServ.extractUsername(token);
                } catch (Exception e) {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    return;
                }

                System.out.println("Authorization header present: true");
                System.out.println("Bearer token present: " + (token != null));
                System.out.println("Extracted username: " + username);

            }

            if (username != null &&
                SecurityContextHolder.getContext().getAuthentication() == null) {

                UserDetails userDetails =
                        userServ.loadUserByUsername(username);

                boolean valid = jwtServ.validateToken(token, userDetails);

                System.out.println("Username: " + username);
                System.out.println("JWT Valid: " + valid);
                System.out.println("Authorities: " + userDetails.getAuthorities());

                if (valid) {

                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    authToken.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authToken);

                    System.out.println("Authentication: " +
                            SecurityContextHolder.getContext().getAuthentication());

                    System.out.println("Is Authenticated: " +
                            SecurityContextHolder.getContext()
                                    .getAuthentication().isAuthenticated());

                    System.out.println("Authorities: " +
                            SecurityContextHolder.getContext()
                                    .getAuthentication().getAuthorities());

                }
            }

            System.out.println("JWT: Before filterChain.doFilter()");

            filterChain.doFilter(request, response);

            System.out.println("JWT: after filterChain.doFilter()");

        } catch (Exception e) {

            System.out.println("JWT FILTER EXCEPTION: " + e.getMessage());
            e.printStackTrace();

            throw new ServletException(e);
        }
    }
}
