import React from 'react';
import { Link } from 'react-router-dom';
import { Backpack, ArrowRight } from 'lucide-react';

// Invitación a la guía para docentes (Inicio y Método)
export default function EnlaceLlevatelo() {
  return (
    <Link to="/llevatelo" className="group flex flex-col sm:flex-row sm:items-center gap-5 p-6 sm:p-8 rounded-3xl bg-indigo-900 text-white hover:bg-indigo-800 transition-colors">
      <Backpack className="w-10 h-10 shrink-0 text-amber-300" />
      <span className="flex-1">
        <span className="block text-2xl font-extrabold font-heading">Llévatelo a tu aula</span>
        <span className="block text-indigo-100 mt-1">¿Eres docente? Descarga la guía y las plantillas para montar las estaciones en tu clase.</span>
      </span>
      <ArrowRight className="w-6 h-6 shrink-0 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
