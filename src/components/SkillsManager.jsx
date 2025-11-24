// src/components/SkillsManager.jsx
import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";

const SkillsManager = () => {
  const [categorias, setCategorias] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState(null);
  const [newCategoria, setNewCategoria] = useState("");
  const [newHabilidad, setNewHabilidad] = useState("");
  const [loading, setLoading] = useState(true);

  // Cargar categorías
  useEffect(() => {
    const colRef = collection(db, "Habilidades");

    const unsubscribe = onSnapshot(
      colRef,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          habilidades: d.data().habilidades || [],
        }));

        // Ordenar categorías alfabéticamente
        docs.sort((a, b) => (a.categoria || "").localeCompare(b.categoria || ""));

        setCategorias(docs);
        setLoading(false);

        // Si no hay categoría seleccionada, seleccionar la primera
        if (!selectedCatId && docs.length > 0) {
          setSelectedCatId((prev) => prev ?? docs[0].id);
        }
      },
      (err) => {
        console.error("Error escuchando habilidades:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Crear categoría
  const handleAddCategoria = async () => {
    if (!newCategoria.trim()) return;

    const id = newCategoria.toLowerCase().replace(/\s+/g, "-");

    await setDoc(doc(db, "Habilidades", id), {
      categoria: newCategoria.trim(),
      habilidades: [],
    });

    setNewCategoria("");
  };

  // Eliminar categoría
  const handleDeleteCategoria = async (catId) => {
    await deleteDoc(doc(db, "Habilidades", catId));

    if (selectedCatId === catId) {
      setSelectedCatId(null);
    }
  };

  // Agregar habilidad
  const handleAddHabilidad = async () => {
    if (!selectedCatId || !newHabilidad.trim()) return;

    const cat = categorias.find((c) => c.id === selectedCatId);
    if (!cat) return;

    const nuevas = [...cat.habilidades, newHabilidad.trim()];

    await setDoc(
      doc(db, "Habilidades", selectedCatId),
      { habilidades: nuevas },
      { merge: true }
    );

    setNewHabilidad("");
  };

  // Eliminar habilidad
  const handleDeleteHabilidad = async (hab) => {
    const cat = categorias.find((c) => c.id === selectedCatId);
    if (!cat) return;

    const nuevas = cat.habilidades.filter((h) => h !== hab);

    await setDoc(
      doc(db, "Habilidades", selectedCatId),
      { habilidades: nuevas },
      { merge: true }
    );
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div className="skills-manager">
      <h2>Administrador de Habilidades</h2>

      {/* Crear categoría */}
      <div>
        <input
          type="text"
          value={newCategoria}
          onChange={(e) => setNewCategoria(e.target.value)}
          placeholder="Nueva categoría"
        />
        <button onClick={handleAddCategoria}>Agregar categoría</button>
      </div>

      {/* Lista de categorías */}
      <ul>
        {categorias.map((cat) => (
          <li
            key={cat.id}
            onClick={() => setSelectedCatId(cat.id)}
            style={{
              cursor: "pointer",
              fontWeight: cat.id === selectedCatId ? "bold" : "normal",
            }}
          >
            {cat.categoria}
            <button onClick={() => handleDeleteCategoria(cat.id)}>X</button>
          </li>
        ))}
      </ul>

      {/* Habilidades de la categoría seleccionada */}
      {selectedCatId && (
        <div className="habilidades-panel">
          <h3>
            Habilidades de:{" "}
            {categorias.find((c) => c.id === selectedCatId)?.categoria}
          </h3>

          {/* Añadir habilidad */}
          <div>
            <input
              type="text"
              value={newHabilidad}
              onChange={(e) => setNewHabilidad(e.target.value)}
              placeholder="Nueva habilidad"
            />
            <button onClick={handleAddHabilidad}>Agregar</button>
          </div>

          {/* Lista de habilidades */}
          <ul>
            {categorias
              .find((c) => c.id === selectedCatId)
              ?.habilidades.map((hab) => (
                <li key={hab}>
                  {hab}
                  <button onClick={() => handleDeleteHabilidad(hab)}>X</button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SkillsManager;
