
package cl.duoc.forofs3.foro.config;

import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public JwtDecoder jwtDecoder(
            @Value("${app.jwt.secret}") String secret) {

        byte[] bytes = Base64.getDecoder().decode(secret);

        if (bytes.length < 32) {
            throw new IllegalArgumentException(
                "JWT_SECRET debe contener al menos 32 bytes"
            );
        }

        SecretKey key = new SecretKeySpec(
            bytes,
            "HmacSHA256"
        );

        NimbusJwtDecoder decoder = NimbusJwtDecoder
            .withSecretKey(key)
            .macAlgorithm(MacAlgorithm.HS256)
            .build();

        decoder.setJwtValidator(
            JwtValidators.createDefaultWithIssuer(
                "foro-fullstack3"
            )
        );

        return decoder;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        JwtGrantedAuthoritiesConverter roles =
            new JwtGrantedAuthoritiesConverter();

        roles.setAuthoritiesClaimName("rol");
        roles.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter converter =
            new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(roles);

        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )
            .authorizeHttpRequests(auth -> auth

                // Lectura pública
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/categorias/**",
                    "/api/temas/**",
                    "/api/comentarios/**",
                    "/api/estado/**"
                ).permitAll()

                // Categorías: escritura exclusiva de ADMIN
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/categorias/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/categorias/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/categorias/**"
                ).hasRole("ADMIN")

                // Temas y comentarios:
                // requieren usuario autenticado
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/temas",
                    "/api/temas/*/comentarios"
                ).hasAnyRole("USER", "ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/temas/*",
                    "/api/comentarios/*"
                ).hasAnyRole("USER", "ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/temas/*",
                    "/api/comentarios/*"
                ).hasAnyRole("USER", "ADMIN")

                // Denegar cualquier ruta no contemplada
                .anyRequest().denyAll()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt
                    .jwtAuthenticationConverter(converter)
                )
            );

        return http.build();
    }
}
