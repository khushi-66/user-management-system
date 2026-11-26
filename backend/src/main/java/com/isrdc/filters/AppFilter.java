package com.isrdc.filters;

import java.io.IOException;
import java.util.Collections;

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
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
		    filterChain.doFilter(request, response);
		    return;
		}
		// TODO Auto-generated method stub
		String authHdr = request.getHeader("Authorization");
		String token = null;		
		String username = null;
		
		if(authHdr != null && authHdr.startsWith("Bearer ")) {
			token = authHdr.substring(7);
			
			try {

			    username = jwtServ.extractUsername(token);

			} catch (Exception e) {

			    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
			    return;
			}
		}
		
		
		
		if(username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
			UserDetails userDetails = userServ.loadUserByUsername(username);
			if(jwtServ.validateToken(token, userDetails)) {
				UsernamePasswordAuthenticationToken authToken 
						= new UsernamePasswordAuthenticationToken(userDetails, null,  userDetails.getAuthorities());
				authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
				SecurityContextHolder.getContext().setAuthentication(authToken);
			}
		}
		
		filterChain.doFilter(request, response);
	}
}
