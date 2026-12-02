<?php

namespace App\Models\Concerns;

trait AtributosOracle
{
    public function getAttribute($key)
    {
        if (! is_string($key) || $key === '') {
            return parent::getAttribute($key);
        }

        $valor = parent::getAttribute($key);

        if ($valor === null && strtolower($key) !== $key) {
            $valor = parent::getAttribute(strtolower($key));
        }

        return $valor;
    }
}
