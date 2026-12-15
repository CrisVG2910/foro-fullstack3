
package cl.duoc.forofs3.usuarios.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import cl.duoc.forofs3.usuarios.dto.*;
import cl.duoc.forofs3.usuarios.service.UsuarioService;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<UsuarioResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public UsuarioResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> crear(
            @Valid @RequestBody UsuarioCrearRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.crear(request));
    }

    @PutMapping("/{id}")
    public UsuarioResponse actualizar(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioActualizarRequest request) {

        return service.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }


    @GetMapping("/me")
    public UsuarioResponse miPerfil(
            JwtAuthenticationToken authentication) {

        return service.obtenerMiPerfil(
            authentication.getToken().getSubject()
        );
    }

    @PutMapping("/me")
    public UsuarioResponse actualizarMiPerfil(
            JwtAuthenticationToken authentication,
            @Valid @RequestBody UsuarioActualizarRequest request) {

        return service.actualizarMiPerfil(
            authentication.getToken().getSubject(),
            request
        );
    }

}
