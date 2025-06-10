// src/components/UserForm.jsx
import React, { useState, useEffect } from 'react';
import {
  User, Mail, MapPin, Phone, Calendar, CheckCircle, AlertCircle, Loader2
} from 'lucide-react';

const COLORS = {
  primary: '#3B82F6',
  success: '#10B981',
  error: '#DC2626'
};

const initialState = {
  nom: '',
  prenom: '',
  adresse: '',
  email: '',
  telephone: '',
  dateCreation: ''
};

const validate = (values) => {
  const errors = {};
  if (!values.nom) errors.nom = 'Le nom est requis';
  if (!values.prenom) errors.prenom = 'Le prénom est requis';
  if (!values.adresse) errors.adresse = 'L’adresse est requise';
  if (!values.email) {
    errors.email = 'L’email est requis';
  } else if (!/^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(values.email)) {
    errors.email = 'Email invalide';
  }
  if (!values.telephone) {
    errors.telephone = 'Le téléphone est requis';
  } else if (!/^(\+33|0)[1-9](\d{2}){4}$/.test(values.telephone.replace(/\s/g, ''))) {
    errors.telephone = 'Numéro français invalide';
  }
  return errors;
};

// Format téléphone FR en 06 12 34 56 78
const formatPhone = (value) => {
  let nums = value.replace(/\D/g, '').slice(0, 10);
  if (!nums.startsWith('0') && !nums.startsWith('33')) nums = '0' + nums;
  return nums.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
};

export default function UserForm() {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Génère la date auto lors du montage
  useEffect(() => {
    const now = new Date();
    setValues((v) => ({
      ...v,
      dateCreation: now.toLocaleString('fr-FR', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      })
    }));
  }, []);

  // Validation temps réel
  useEffect(() => {
    setErrors(validate(values));
  }, [values]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let val = value;
    if (name === 'telephone') val = formatPhone(value);
    setValues((v) => ({ ...v, [name]: val }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  //fonction handleSubmit
const handleSubmit = async (e) => {
  e.preventDefault();
  setTouched({
    nom: true, prenom: true, adresse: true, email: true, telephone: true
  });
  if (Object.keys(validate(values)).length) return;
  setLoading(true);
  setSuccess(false);

  try {
    // Appel API vers backend
    const res = await fetch("http://localhost:3000/api/v1/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: values.nom,
        prenom: values.prenom,
        adresse: values.adresse,
        email: values.email,
        telephone: values.telephone,
        dateCreation: values.dateCreation
      })
    });

    const data = await res.json();
    if (res.ok) {
      setSuccess(true);
      setValues({
        ...initialState,
        dateCreation: new Date().toLocaleString('fr-FR', {
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit'
        })
      });
      setTouched({});
      setTimeout(() => setSuccess(false), 2200);
    } else {
      alert(data.error || "Erreur lors de l’enregistrement");
    }
  } catch (err) {
    console.error("Erreur lors de la soumission :", err);
    alert("Erreur de connexion au serveur");
  } finally {
    setLoading(false);
  }
};


  /*   const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      nom: true, prenom: true, adresse: true, email: true, telephone: true
    });
    if (Object.keys(validate(values)).length) return;
    setLoading(true);
    setSuccess(false);

    // Simulation async (remplace par ton API ensuite)
    await new Promise((res) => setTimeout(res, 1300));
    setLoading(false);
    setSuccess(true);
    setValues(() => ({
      ...initialState,
      dateCreation: new Date().toLocaleString('fr-FR', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      })
    }));
    setTouched({});
    setTimeout(() => setSuccess(false), 2200);
  }; */

  // Champ générique avec icône, label, etc.
  const renderField = (name, label, Icon, type = 'text', autoComplete = '') => (
    <div className="mb-4">
      <label className="block text-gray-700 font-semibold mb-1 flex items-center gap-2">
        <Icon className="w-5 h-5 text-blue-500" />
        {label}
      </label>
      <input
        type={type}
        name={name}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={handleChange}
        onBlur={handleBlur}
        className={`transition-all duration-200 w-full px-4 py-2 rounded-2xl border
          bg-white shadow-sm focus:ring-2 focus:outline-none
          text-gray-800 font-medium
          ${touched[name] && errors[name]
            ? 'border-red-500 focus:ring-red-100'
            : 'border-gray-300 focus:border-blue-400 focus:ring-blue-100'
          }
          `}
        disabled={loading}
      />
      <div className="h-5 mt-1">
        {touched[name] && errors[name] && (
          <span className="text-xs text-red-600 flex items-center gap-1 animate-fadeIn">
            <AlertCircle className="w-4 h-4" /> {errors[name]}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 mt-8
      flex flex-col gap-2
      animate-fadeIn
      ">
      <h2 className="text-2xl font-bold text-blue-600 mb-1 flex items-center gap-2">
        <User className="w-7 h-7" strokeWidth={2.5} />
        Nouveau Contact
      </h2>
      <p className="text-gray-500 mb-6">Remplissez le formulaire ci-dessous.</p>

      <form onSubmit={handleSubmit} autoComplete="off">
        {renderField('nom', 'Nom', User, 'text', 'family-name')}
        {renderField('prenom', 'Prénom', User, 'text', 'given-name')}
        {renderField('adresse', 'Adresse', MapPin)}
        {renderField('email', 'E-mail', Mail, 'email', 'email')}
        {renderField('telephone', 'Téléphone', Phone, 'tel', 'tel')}
        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-1 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            Date/Heure de création
          </label>
          <input
            type="text"
            value={values.dateCreation}
            disabled
            className="w-full px-4 py-2 rounded-2xl border border-gray-300 bg-gray-100 text-gray-600 font-mono"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-2xl font-bold text-lg shadow-md
            transition-all duration-200
            flex items-center justify-center gap-2
            ${
              loading
                ? 'bg-blue-300 text-white cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }
            `}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin w-5 h-5" /> Envoi…
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" /> Envoyer
            </>
          )}
        </button>
      </form>

      {success && (
        <div className="mt-5 flex items-center justify-center gap-2 p-3 bg-green-100 rounded-2xl text-green-700 font-bold text-base shadow animate-fadeIn">
          <CheckCircle className="w-5 h-5" color={COLORS.success} /> Enregistré avec succès !
        </div>
      )}
    </div>
  );
}