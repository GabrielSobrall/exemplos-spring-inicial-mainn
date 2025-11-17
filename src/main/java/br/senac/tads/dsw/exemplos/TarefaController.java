package br.senac.tads.dsw.exemplos;

import java.util.Collection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/tarefas")
@CrossOrigin(origins = "*")
public class TarefaController {

    @Autowired
    private TarefaService tarefaService;

    @GetMapping
    public Collection<Tarefa> listarTarefas() {
        return tarefaService.listarTodas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tarefa> buscarPorId(@PathVariable Long id) {
        return tarefaService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<String> salvarTarefa(@RequestBody @Valid Tarefa novaTarefa) {
        tarefaService.salvar(novaTarefa);
        return ResponseEntity.status(201).body("Tarefa criada com sucesso!");
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> atualizarTarefa(@PathVariable Long id, @RequestBody @Valid Tarefa tarefaAtualizada) {
        return tarefaService.atualizar(id, tarefaAtualizada)
                .map(t -> ResponseEntity.ok("Tarefa atualizada com sucesso!"))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletarTarefa(@PathVariable Long id) {
        boolean removed = tarefaService.excluir(id);
        if (removed) {
            return ResponseEntity.ok("Tarefa excluída com sucesso!");
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
